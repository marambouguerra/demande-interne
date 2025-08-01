import express from 'express';
import mysql from 'mysql2/promise';

const router = express.Router();

const db = await mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'projet'
});

router.get('/dashboard/stats/:userId', async (req, res) => {
  const { userId } = req.params;

  try {
    const [totalRows] = await db.execute(
      `SELECT COUNT(*) as total FROM requests WHERE user_id = ?`, [userId]
    );
    const [doneRows] = await db.execute(
      `SELECT COUNT(*) as done FROM requests WHERE status = 'Resolved' AND user_id = ?`, [userId]
    );
    const [pendingRows] = await db.execute(
      `SELECT COUNT(*) as pending FROM requests WHERE status = 'Pending' AND user_id = ?`, [userId]
    );
    const [inProgressRows] = await db.execute(
      `SELECT COUNT(*) as inprogress FROM requests WHERE status = 'In Progress' AND user_id = ?`, [userId]
    );
    const [todayRows] = await db.execute(
      `SELECT COUNT(*) as today FROM requests WHERE DATE(created_at) = CURDATE() AND user_id = ?`, [userId]
    );
    const [monthRows] = await db.execute(
      `SELECT COUNT(*) as thisMonth FROM requests WHERE MONTH(created_at) = MONTH(CURDATE()) AND YEAR(created_at) = YEAR(CURDATE()) AND user_id = ?`, [userId]
    );
    const [byType] = await db.execute(
      `SELECT request_type, COUNT(*) as count FROM requests WHERE user_id = ? GROUP BY request_type`, [userId]
    );

    res.json({
      total: totalRows[0].total,
      done: doneRows[0].done,
      pending: pendingRows[0].pending,
      inprogress: inProgressRows[0].inprogress,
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
