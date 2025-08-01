// back-end-auth.js
import express from 'express';
import mysql   from 'mysql2/promise';
import bcrypt  from 'bcrypt';
import dotenv  from 'dotenv';

dotenv.config();
const router = express.Router();

// MySQL pool (dotenv picks up .env values)
const pool = mysql.createPool({
  host:     process.env.DB_HOST,
  user:     process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

// ── REGISTER ──────────────────────────────────────────────────────────────────
router.post('/register', async (req, res) => {
  const { first_name, last_name, email, phone, password, department, role } = req.body;
  if (!first_name || !last_name || !email || !password || !department) {
    return res.status(400).json({ message: 'Missing required fields' });
  }
  try {
    const conn = await pool.getConnection();
    const [exists] = await conn.query('SELECT id FROM users WHERE email = ?', [email]);
    if (exists.length) {
      conn.release();
      return res.status(409).json({ message: 'Email already in use' });
    }
    const hash = await bcrypt.hash(password, 10);
    const [result] = await conn.query(
      `INSERT INTO users 
         (first_name, last_name, email, phone, password, department, role)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [first_name, last_name, email, phone, hash, department, role || 'user']
    );
    conn.release();
    res.status(201).json({ id: result.insertId, message: 'User registered' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ── LOGIN ─────────────────────────────────────────────────────────────────────
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Missing email or password' });
  }
  try {
    const conn = await pool.getConnection();
    const [rows] = await conn.query(
      'SELECT id, password, role FROM users WHERE email = ?',
      [email]
    );
    conn.release();
    if (!rows.length) return res.status(401).json({ message: 'Invalid credentials' });

    const user = rows[0];
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });

    res.json({ id: user.id, role: user.role });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ── GET /api/requests ─────────────────────────────────────────────────────────
router.get('/requests', async (req, res) => {
  const { userId, role, search } = req.query;
  let sql    = 'SELECT * FROM requests';
  const vals = [];
  if (role !== 'admin') {
    sql += ' WHERE user_id = ?';
    vals.push(userId);
  }
  if (search) {
    sql += vals.length ? ' AND ' : ' WHERE ';
    sql += '(item LIKE ? OR request_type LIKE ? OR status LIKE ?)';
    vals.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }
  try {
    const conn = await pool.getConnection();
    const [rows] = await conn.query(sql, vals);
    conn.release();
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ── POST /api/requests ────────────────────────────────────────────────────────
router.post('/requests', async (req, res) => {
  const { user_id, request_type, item, expected_date, description } = req.body;
  if (!user_id || !request_type || !item || !expected_date || !description) {
    return res.status(400).json({ message: 'Missing required fields' });
  }
  try {
    const conn = await pool.getConnection();
    const [result] = await conn.query(
      `INSERT INTO requests 
         (user_id, request_type, item, status, description, expected_date, created_at)
       VALUES (?, ?, ?, 'Pending', ?, ?, NOW())`,
      [user_id, request_type, item, description, expected_date]
    );
    conn.release();
    res.status(201).json({ id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/requests/:id', async (req, res) => {
  const id = req.params.id;
  const { request_type, item, expected_date, description } = req.body;
  if (!request_type || !item || !expected_date || !description) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  try {
    const conn = await pool.getConnection();
    const [result] = await conn.query(
      `UPDATE requests
         SET request_type = ?, item = ?, description = ?, expected_date = ?
       WHERE id = ? AND status = 'Pending'`,
      [request_type, item, description, expected_date, id]
    );
    conn.release();

    if (result.affectedRows === 0) {
      return res
        .status(400)
        .json({ message: 'Cannot update non-pending or nonexistent request' });
    }
    res.json({ message: 'Updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});
router.get('/requests/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const conn = await pool.getConnection();
    const [rows] = await conn.query('SELECT * FROM requests WHERE id = ?', [id]);
    conn.release();
    
    if (!rows.length) {
      return res.status(404).json({ message: 'Request not found' });
    }
    
    res.json(rows[0]); // Return the request object
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});
router.delete('/requests/:id', async (req, res) => {
  const id = req.params.id;
  
  try {
    const conn = await pool.getConnection();
    
    // Check if the request exists and if it is either 'Pending' or 'Resolved'
    const [request] = await conn.query('SELECT status FROM requests WHERE id = ?', [id]);

    if (request.length === 0) {
      // If no request is found
      return res.status(404).json({ message: 'Request not found' });
    }

    const requestStatus = request[0].status;

    // Only allow deletion if status is either 'Pending' or 'Resolved'
    if (requestStatus !== 'Pending' ) {
      return res.status(400).json({ message: 'Request can only be deleted if it is Pending' });
    }

    // First, delete related records from the request_history table
    await conn.query('DELETE FROM request_history WHERE request_id = ?', [id]);

    // Then delete the request from the requests table
    const [result] = await conn.query('DELETE FROM requests WHERE id = ?', [id]);

    conn.release();

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Request not found' });
    }

    res.json({ message: 'Request deleted successfully' });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});



///////////////////////
router.get('/stats', async (req, res) => {
  try {
    const [totalRows] = await db.execute(`SELECT COUNT(*) as total FROM request`);
    const [doneRows] = await db.execute(`SELECT COUNT(*) as done FROM request WHERE status = 'Done'`);
    const [pendingRows] = await db.execute(`SELECT COUNT(*) as pending FROM request WHERE status = 'Pending'`);

    const [todayRows] = await db.execute(`SELECT COUNT(*) as today FROM request WHERE DATE(created_at) = CURDATE()`);
    const [monthRows] = await db.execute(`SELECT COUNT(*) as thisMonth FROM request WHERE MONTH(created_at) = MONTH(CURDATE()) AND YEAR(created_at) = YEAR(CURDATE())`);
    const [byType] = await db.execute(`SELECT request_type, COUNT(*) as count FROM request GROUP BY request_type`);

    res.json({
      total: totalRows[0].total,
      done: doneRows[0].done,
      pending: pendingRows[0].pending,
      today: todayRows[0].today,
      thisMonth: monthRows[0].thisMonth,
      byType
    });
  } catch (err) {
    console.error('Dashboard error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});



export default router;