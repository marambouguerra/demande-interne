import express from 'express';
import mysql from 'mysql2/promise';

const router = express.Router();

//  Connection to MySQL database
const db = await mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'projet'  // Your actual database name
});

//  Route to get requests for a specific admin based on their department
router.get('/admin-requests/:adminId', async (req, res) => {
  const { adminId } = req.params;
console.log(adminId);
  try {
    // Step 1: Get the department of the admin
    const [adminDepartmentRows] = await db.execute(
      'SELECT department FROM users WHERE id = ?',
      [adminId]
    );
    
    if (adminDepartmentRows.length === 0) {
      return res.status(404).json({ error: 'Admin not found' });
    }
    
    const adminDepartment = adminDepartmentRows[0].department;

    // Step 2: Fetch requests from users in the same department as the admin
    const [requestsRows] = await db.execute(
      `SELECT * FROM requests 
       WHERE user_id IN (SELECT id FROM users WHERE department = ? )
       AND status != 'Resolved' and status != 'Rejected'`, // Exclude resolved requests, you can adjust this condition as needed
      [adminDepartment]
    );
    
    // Send the result back to the frontend
    res.json(requestsRows);
  } catch (err) {
    console.error('Error fetching admin requests:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.put('/admin-requests/:id/status', async (req, res) => {
  const requestId = req.params.id;
  const { newStatus, adminId } = req.body; // Assuming adminId is sent in the body

  if (!adminId) {
    return res.status(400).json({ error: 'Admin ID is required' });
  }

  try {
    // Update the request status
    await db.query('UPDATE requests SET status = ? WHERE id = ?', [newStatus, requestId]);
    console.log("Status updated");

    // Insert into request history if the status is "Resolved"
    await db.execute(
      `INSERT INTO request_history (request_id, status, changed_at, changed_by) 
       VALUES (?, ?, NOW(), ?)`,
      [requestId, newStatus, adminId]
    );

    // If the new status is "Resolved", update the done_date
   
      // Here you should update the 'done_date' in the 'requests' table
      await db.execute(
        `UPDATE requests 
         SET done_date = NOW() 
         WHERE id = ?`,
        [requestId]
      );
  

    res.json({ message: 'Request status updated successfully' });
  } catch (error) {
    console.error('Error updating status:', error);
    res.status(500).json({ error: 'Failed to update request status' });
  }
});
////////
router.get('/admin-info/:adminId', async (req, res) => {
  try {
     
    const { adminId } = req.params;
    const [rows] = await db.execute(
      'SELECT first_name, last_name FROM users WHERE id = ?',
      [adminId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Admin not found' });
    }

    res.json(rows[0]); // Return one object, not array
  } catch (err) {
    console.error('Error fetching admin info:', err);
    res.status(500).json({ error: 'Failed to fetch admin info' });
  }
});

///////
router.get('/requests/:adminId/history', async (req, res) => {
  const { adminId } = req.params;
  console.log("Fetching history for admin ID:", adminId);

  try {
    // Step 1: Get the admin's department
    const [adminDepartmentRows] = await db.execute(
      'SELECT department FROM users WHERE id = ?',
      [adminId]
    );
console.log(adminId)
    if (adminDepartmentRows.length === 0) {
      return res.status(404).json({ error: 'Admin not found' });
    }

    const adminDepartment = adminDepartmentRows[0].department;
console.log(adminDepartment)
    // Step 2: Get resolved requests for users in the same department
    const [resolvedRequests] = await db.execute(
      `SELECT id, created_at, request_type, item, status, expected_date, done_date,
              DATEDIFF(done_date, created_at) AS duration
       FROM requests
       WHERE status = 'Resolved'
       AND user_id IN (
         SELECT id FROM users WHERE department = ? and role = 'user'
       )`,
      [adminDepartment]
    );

    if (resolvedRequests.length === 0) {
      return res.json({ message: 'No resolved requests found for this department' });
    }

    res.json(resolvedRequests);
  } catch (err) {
    console.error('Error fetching resolved request history:', err);
    res.status(500).json({ error: 'Failed to fetch resolved request history' });
  }
});

router.get('/admin-requests', async (req, res) => {
  const { adminId, search, status, type, created_at, expected_date } = req.query;

  try {
    // 1. Retrieve admin department
    const [[adminRow]] = await db.execute(
      'SELECT department FROM users WHERE id = ? AND role = "admin"',
      [adminId]
    );

    if (!adminRow) {
      return res.status(404).json({ message: 'Admin not found' });
    }

    const adminDept = adminRow.department;

    // 2. Build SQL query with basic filters
    let sql = `
      SELECT r.*
      FROM requests r
      JOIN users u ON r.user_id = u.id
      WHERE u.department = ?
      AND r.status IN ('Pending', 'In Progress') -- Always filter by these statuses by default
    `;
    const params = [adminDept];

        if (search) {
          console.log("jhhhhh")
      sql += ' AND r.item LIKE ?'; // Only filter by 'item' field
      params.push(`%${search}%`);
    }

    if (status && ['Pending', 'In Progress'].includes(status)) {
       console.log("jhhhhh0000000000000")
      sql += ' AND r.status = ?';
      params.push(status);
    }

    if (type) {
      sql += ' AND r.request_type = ?';
      params.push(type);
    }

    if (created_at) {
      sql += ' AND r.created_at LIKE ?';
      params.push(`${created_at}%`);
    }

    if (expected_date) {
      sql += ' AND r.expected_date LIKE ?';
      params.push(`${expected_date}%`);
    }

    const [rows] = await db.execute(sql, params);
    res.json(rows);
  } catch (err) {
    console.error('SQL Error', err);
    res.status(500).json({ message: 'Server Error' });
  }
});



router.get('/admin-requests/history/:adminId', async (req, res) => {
  const { adminId } = req.params;
console.log("hiiiibiiiii")
  try {
    const [[adminRow]] = await db.execute(
      'SELECT department FROM users WHERE id = ? AND role = "admin"',
      [adminId]
    );

    if (!adminRow) {
      return res.status(404).json({ message: 'Admin not found' });
    }

    const adminDept = adminRow.department;

    let sql = `
      SELECT r.*, DATEDIFF(r.done_date, r.created_at) AS duration
      FROM requests r
      JOIN users u ON r.user_id = u.id
      WHERE u.department = ? AND r.status = 'Resolved'
    `;
    const params = [adminDept];

    const [rows] = await db.execute(sql, params);
    res.json(rows);
  } catch (err) {
    console.error('Erreur SQL', err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});


router.get('/admin-dashboard', async (req, res) => {
  const adminId = req.query.adminId;

  try {
    // 1. Get the department of the logged-in admin
    const [adminRow] = await db.execute(
      'SELECT department FROM users WHERE id = ?',
      [adminId]
    );
    const adminDept = adminRow[0].department; // Get the department

    // 2. Get total requests in the admin's department
    const [totalRequests] = await db.execute(
      'SELECT COUNT(*) FROM requests r JOIN users u ON r.user_id = u.id WHERE u.department = ?',
      [adminDept]
    );

    // 3. Get resolved requests
    const [resolvedRequests] = await db.execute(
      'SELECT COUNT(*) FROM requests r JOIN users u ON r.user_id = u.id WHERE u.department = ? AND r.status = "Resolved"',
      [adminDept]
    );

    // 4. Get pending requests
    const [pendingRequests] = await db.execute(
      'SELECT COUNT(*) FROM requests r JOIN users u ON r.user_id = u.id WHERE u.department = ? AND r.status = "Pending"',
      [adminDept]
    );

    // 5. Get in-progress requests
    const [inProgressRequests] = await db.execute(
      'SELECT COUNT(*) FROM requests r JOIN users u ON r.user_id = u.id WHERE u.department = ? AND r.status = "In Progress"',
      [adminDept]
    );

    // 6. Get requests today
    const [requestsToday] = await db.execute(
      'SELECT COUNT(*) FROM requests r JOIN users u ON r.user_id = u.id WHERE u.department = ? AND DATE(r.created_at) = CURDATE()',
      [adminDept]
    );

    // 7. Get requests this month
    const [requestsThisMonth] = await db.execute(
      'SELECT COUNT(*) FROM requests r JOIN users u ON r.user_id = u.id WHERE u.department = ? AND MONTH(r.created_at) = MONTH(CURDATE())',
      [adminDept]
    );

    // 8. Get average duration of resolved requests (days between created_at and done_date)
    const [averageDuration] = await db.execute(
      'SELECT AVG(DATEDIFF(r.done_date, r.created_at)) AS avg_duration FROM requests r JOIN users u ON r.user_id = u.id WHERE u.department = ? AND r.status = "Resolved"',
      [adminDept]
    );

    // 9. Get count of requests by type (Purchase, Repair, Software)
    const [requestTypes] = await db.execute(
      'SELECT request_type, COUNT(*) as count FROM requests r JOIN users u ON r.user_id = u.id WHERE u.department = ? GROUP BY request_type',
      [adminDept]
    );

    // Send the response with all gathered data
    res.json({
      totalRequests: totalRequests[0]['COUNT(*)'],
      resolvedRequests: resolvedRequests[0]['COUNT(*)'],
      pendingRequests: pendingRequests[0]['COUNT(*)'],
      inProgressRequests: inProgressRequests[0]['COUNT(*)'],
      requestsToday: requestsToday[0]['COUNT(*)'],
      requestsThisMonth: requestsThisMonth[0]['COUNT(*)'],
      averageDuration: averageDuration[0].avg_duration,
      requestTypes: requestTypes
    });
  } catch (err) {
    console.error('Error fetching dashboard data:', err);
    res.status(500).json({ message: 'Error fetching dashboard data' });
  }
});



export default router;
