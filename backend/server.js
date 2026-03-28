// backend/server.js
const express = require('express');
const cors = require('cors');
const db = require('./db').default;

const app = express();
app.use(cors());
app.use(express.json());

// 1. ADVANCED QUERY: University Stats (Multiple Aggregations)
app.get('/api/stats', async (req, res) => {
    try {
        const query = `
            SELECT 
                (SELECT COUNT(*) FROM Students) as Total_Students,
                (SELECT COUNT(*) FROM Courses) as Total_Courses,
                (SELECT ROUND(AVG(Marks), 2) FROM Grades) as University_Average
        `;
        const [rows] = await db.query(query);
        res.json(rows[0]);
    } catch (err) {
        console.error("Stats Error:", err);
        res.status(500).json({ error: err.message });
    }
});

// 2. COMPLEX QUERY: Course Averages (GROUP BY + JOIN)
app.get('/api/analytics', async (req, res) => {
    try {
        const query = `
            SELECT c.Course_Name, ROUND(AVG(g.Marks), 2) as Average_Marks 
            FROM Courses c
            LEFT JOIN Grades g ON c.Course_ID = g.Course_ID
            GROUP BY c.Course_ID, c.Course_Name
            ORDER BY Average_Marks DESC
        `;
        const [rows] = await db.query(query);
        res.json(rows);
    } catch (err) {
        console.error("Analytics Error:", err);
        res.status(500).json({ error: err.message });
    }
});

// 3. MAIN DASHBOARD: Recent Grades (Multiple JOINs)
// --- NEW DASHBOARD: Group by Student to stop repeating names ---
// 3. MAIN DASHBOARD: Group by Student
app.get('/api/dashboard', async (req, res) => {
    try {
        const query = `
            SELECT 
                s.Student_ID AS Student_ID, 
                s.First_Name AS First_Name, 
                s.Last_Name AS Last_Name, 
                s.Branch AS Branch, 
                ROUND(AVG(g.Marks), 2) AS CGPA, 
                COUNT(g.Grade_ID) AS Courses_Enrolled
            FROM Students s
            LEFT JOIN Grades g ON s.Student_ID = g.Student_ID
            GROUP BY s.Student_ID
            ORDER BY s.Student_ID DESC
            LIMIT 20
        `;
        const [rows] = await db.query(query);
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// --- NEW ROUTE: Get a specific student's Report Card ---
app.get('/api/students/:id/grades', async (req, res) => {
    try {
        const query = `
            SELECT g.Grade_ID, c.Course_Name, g.Marks, c.Credits 
            FROM Grades g
            JOIN Courses c ON g.Course_ID = c.Course_ID
            WHERE g.Student_ID = ?
        `;
        const [rows] = await db.query(query, [req.params.id]);
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// --- NEW ROUTE: Update a specific mark ---
app.put('/api/grades/:gradeId', async (req, res) => {
    try {
        const { marks } = req.body;
        await db.query('UPDATE Grades SET Marks = ? WHERE Grade_ID = ?', [marks, req.params.gradeId]);
        res.json({ message: 'Grade updated successfully' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// --- NEW ROUTE: Fetch Audit Log ---
app.get('/api/audit', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM Student_Audit_Log ORDER BY Action_Timestamp DESC');
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// 4. CASCADE DELETE DEMO
app.delete('/api/students/:id', async (req, res) => {
    try {
        const studentId = req.params.id;
        await db.query('DELETE FROM Students WHERE Student_ID = ?', [studentId]);
        res.json({ message: `Student ${studentId} and all their grades were cascade deleted.` });
    } catch (err) {
        console.error("Delete Error:", err);
        res.status(500).json({ error: err.message });
    }
});

// Add this route to server.js to call your Stored Procedure
app.post('/api/students', async (req, res) => {
    try {
        const { id, firstName, lastName, branch, year } = req.body;
        
        // Calling the Stored Procedure using CALL
        await db.query('CALL EnrollNewStudent(?, ?, ?, ?, ?)', 
            [id, firstName, lastName, branch, year]
        );
        
        res.json({ message: 'Student Successfully Enrolled via Stored Procedure!' });
    } catch (err) {
        console.error("Insert Error:", err);
        res.status(500).json({ error: err.message });
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`🚀 Pro Server running on http://localhost:${PORT}`);
});