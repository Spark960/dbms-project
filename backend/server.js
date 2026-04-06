// backend/server.js
const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

// 1. ADVANCED QUERY: University Stats
app.get('/api/stats', async (req, res) => {
    try {
        const query = `
            SELECT 
                (SELECT COUNT(*) FROM Students) as Total_Students,
                (SELECT COUNT(*) FROM Courses WHERE Credits > 0) as Total_Courses,
                (SELECT ROUND(AVG(Running_Grade_Percentage) / 10, 2) FROM Course_Final_Grades) as University_Average
        `;
        const [rows] = await db.query(query);
        res.json(rows[0]);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// 2. COMPLEX QUERY: Course Averages 
app.get('/api/analytics', async (req, res) => {
    try {
        const query = `
            SELECT c.Course_Name, ROUND(AVG(cfg.Running_Grade_Percentage), 2) as Average_Marks 
            FROM Courses c
            LEFT JOIN Course_Final_Grades cfg ON c.Course_ID = cfg.Course_ID
            WHERE c.Credits > 0
            GROUP BY c.Course_ID, c.Course_Name
            ORDER BY Average_Marks DESC
        `;
        const [rows] = await db.query(query);
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// 3. MAIN DASHBOARD: Students
app.get('/api/dashboard', async (req, res) => {
    try {
        const query = `
            SELECT 
                s.Student_ID AS Student_ID, 
                s.First_Name AS First_Name, 
                s.Last_Name AS Last_Name, 
                s.Branch AS Branch, 
                ROUND(AVG(cfg.Running_Grade_Percentage) / 10, 2) AS CGPA, 
                COUNT(DISTINCT cfg.Course_ID) AS Courses_Enrolled
            FROM Students s
            LEFT JOIN Course_Final_Grades cfg ON s.Student_ID = cfg.Student_ID
            GROUP BY s.Student_ID
            ORDER BY s.Student_ID ASC
        `;
        const [rows] = await db.query(query);
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/audit-logs', async (req, res) => {
    try {
        const query = `
            SELECT 
                ABS(Course_ID) AS Deleted_Student_ID, 
                Course_Name AS Audit_Detail, 
                Prof_Name AS Timestamp
            FROM Courses 
            WHERE Credits = -1
        `;
        const [rows] = await db.query(query);
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/students/:id/grades', async (req, res) => {
    try {
        const query = `
            SELECT 
                c.Course_ID, c.Course_Name, c.Credits, 
                COALESCE(scr.Running_Percentage, 0) as Marks, 
                COALESCE(scr.Letter_Grade, 'N/A') as Letter_Grade
            FROM Student_Course_Results scr
            JOIN Courses c ON scr.Course_ID = c.Course_ID
            WHERE scr.Student_ID = ?
        `;
        const [rows] = await db.query(query, [req.params.id]);
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/students/:id/courses/:courseId/assessments', async (req, res) => {
    try {
        const query = `
            SELECT 
                a.Assessment_ID, a.Assessment_Name, a.Max_Marks, a.Weightage,
                g.Marks_Obtained, g.Grade_ID
            FROM Assessments a
            LEFT JOIN Grades g ON a.Assessment_ID = g.Assessment_ID AND g.Student_ID = ?
            WHERE a.Course_ID = ?
        `;
        const [rows] = await db.query(query, [req.params.id, req.params.courseId]);
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET All Courses
app.get('/api/courses', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM Courses WHERE Credits > 0');
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST Create A New Course Structure
app.post('/api/courses', async (req, res) => {
    try {
        const { id, name, profName, credits } = req.body;
        // 1. Validate ID doesn't exist
        const [existing] = await db.query('SELECT * FROM Courses WHERE Course_ID = ?', [id]);
        if(existing.length > 0) return res.status(400).json({ error: "Course ID is already in use." });
        
        // 2. Insert Base Course Profile
        await db.query('INSERT INTO Courses (Course_ID, Course_Name, Prof_Name, Credits, Max_Capacity) VALUES (?, ?, ?, ?, ?)', [id, name, profName, credits, 60]);
        
        // 3. Systematically hook Grade Topology Baseline Values exclusively bound to incoming ID.
        await db.query(`INSERT INTO Grade_Cutoffs (Course_ID, Grade_Label, Min_Percentage, Max_Percentage) VALUES 
             (?, 'A', 90, 100), (?, 'B', 80, 89.99), (?, 'C', 70, 79.99), (?, 'D', 60, 69.99)`, 
             [id, id, id, id]
        );
        res.json({ message: "Course securely designed and topology successfully populated." });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET Cutoffs for a Course
app.get('/api/courses/:id/cutoffs', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM Grade_Cutoffs WHERE Course_ID = ? ORDER BY Min_Percentage DESC', [req.params.id]);
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// UPDATE Cutoffs values for a Course
app.put('/api/cutoffs/:id', async (req, res) => {
    try {
        const cutoffId = req.params.id;
        const { minPercentage } = req.body;
        await db.query('UPDATE Grade_Cutoffs SET Min_Percentage = ? WHERE Cutoff_ID = ?', [minPercentage, cutoffId]);
        res.json({ message: "Cutoff effectively modified." });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST Enroll Student
app.post('/api/courses/:id/enroll', async (req, res) => {
    try {
        const courseId = req.params.id;
        const { studentId } = req.body;
        
        const [existing] = await db.query(
            'SELECT * FROM Grades g JOIN Assessments a ON g.Assessment_ID = a.Assessment_ID WHERE g.Student_ID = ? AND a.Course_ID = ?', 
            [studentId, courseId]
        );
        if (existing.length > 0) return res.status(400).json({ error: "Already enrolled" });

        const [assessments] = await db.query('SELECT Assessment_ID FROM Assessments WHERE Course_ID = ?', [courseId]);
        for(let a of assessments) {
            await db.query('INSERT INTO Grades (Student_ID, Assessment_ID, Marks_Obtained) VALUES (?, ?, NULL)', [studentId, a.Assessment_ID]);
        }
        res.json({ message: "Successfully enrolled" });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST Mass Enroll Entire Branch
app.post('/api/courses/:id/enroll-branch', async (req, res) => {
    try {
        const courseId = req.params.id;
        const { branch } = req.body;
        
        const [students] = await db.query('SELECT Student_ID FROM Students WHERE Branch = ?', [branch]);
        if(students.length === 0) return res.status(404).json({ error: "No students actively exist matching this branch." });

        const [assessments] = await db.query('SELECT Assessment_ID FROM Assessments WHERE Course_ID = ?', [courseId]);
        
        let batchCount = 0;
        for(let s of students) {
            const [existing] = await db.query(
                'SELECT 1 FROM Grades g JOIN Assessments a ON g.Assessment_ID = a.Assessment_ID WHERE g.Student_ID = ? AND a.Course_ID = ? LIMIT 1', 
                [s.Student_ID, courseId]
            );
            if (existing.length === 0) {
                for(let a of assessments) {
                    await db.query('INSERT INTO Grades (Student_ID, Assessment_ID, Marks_Obtained) VALUES (?, ?, NULL)', [s.Student_ID, a.Assessment_ID]);
                }
                batchCount++;
            }
        }
        res.json({ message: `Batch Execution successful. Mapped ${batchCount} unregistered students into Course Matrix.` });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST Add Assessment dynamically
app.post('/api/courses/:id/assessments', async (req, res) => {
    try {
        const courseId = req.params.id;
        const { name, maxMarks, weightage } = req.body;
        
        const [result] = await db.query(
            'INSERT INTO Assessments (Course_ID, Assessment_Name, Max_Marks, Weightage) VALUES (?, ?, ?, ?)', 
            [courseId, name, maxMarks, weightage]
        );
        const newAssessmentId = result.insertId;

        const [students] = await db.query('SELECT DISTINCT g.Student_ID FROM Grades g JOIN Assessments a ON g.Assessment_ID = a.Assessment_ID WHERE a.Course_ID = ?', [courseId]);

        for(let s of students) {
            await db.query('INSERT INTO Grades (Student_ID, Assessment_ID, Marks_Obtained) VALUES (?, ?, NULL)', [s.Student_ID, newAssessmentId]);
        }
        res.json({ message: "Assessment created and synced to all enrolled students" });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/grades', async (req, res) => {
    try {
        const { studentId, assessmentId, marks, gradeId } = req.body;
        
        if (marks !== null && marks !== "" && marks !== undefined) {
            // Check implicit 0 boundary
            if (Number(marks) < 0) return res.status(400).json({ error: "Negative Marks are not allowed" });
            
            // Check dynamic Max_Marks structural ceiling
            const [assessment] = await db.query('SELECT Max_Marks FROM Assessments WHERE Assessment_ID = ?', [assessmentId]);
            if(assessment.length > 0 && Number(marks) > Number(assessment[0].Max_Marks)) {
                return res.status(400).json({ error: `Value blocked: Marks cannot exceed Assessment threshold of ${assessment[0].Max_Marks}` });
            }
        }
        
        const finalMarks = (marks === null || marks === "" || marks === undefined) ? null : marks;

        if (gradeId) {
            await db.query('UPDATE Grades SET Marks_Obtained = ? WHERE Grade_ID = ?', [finalMarks, gradeId]);
        } else {
            await db.query('INSERT INTO Grades (Student_ID, Assessment_ID, Marks_Obtained) VALUES (?, ?, ?)', [studentId, assessmentId, finalMarks]);
        }
        
        res.json({ message: 'Grade updated successfully' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE Cascade demo
app.delete('/api/students/:id', async (req, res) => {
    try {
        await db.query('DELETE FROM Students WHERE Student_ID = ?', [req.params.id]);
        res.json({ message: `Student ${req.params.id} deleted` });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE Course
app.delete('/api/courses/:id', async (req, res) => {
    try {
        await db.query('DELETE FROM Courses WHERE Course_ID = ?', [req.params.id]);
        res.json({ message: `Course ${req.params.id} successfully deleted` });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST Create Student with Automated Cascading Branch Enrollment
app.post('/api/students', async (req, res) => {
    try {
        const { id, firstName, lastName, branch, year } = req.body;
        
        // 1. Create native profile using existing Stored Procedure boundary constraint
        await db.query('CALL EnrollNewStudent(?, ?, ?, ?, ?)', [id, firstName, lastName, branch, year]);
        
        // 2. Identify curriculum layout relative to specific branch methodology
        let targetCourses = [];
        if (branch === 'CSE') targetCourses = [101, 102];
        else if (branch === 'ECE') targetCourses = [103, 104];
        else if (branch === 'IT') targetCourses = [107, 108];
        else if (branch === 'CCE') targetCourses = [105, 106];
        
        // Inject Core University mandatory requirement class pseudo-randomly
        targetCourses.push(id % 2 === 0 ? 109 : 110);
        
        // 3. Systematically query each assessment related to their matched courses and deploy blank Grades natively!
        for(let courseId of targetCourses) {
            const [assessments] = await db.query('SELECT Assessment_ID FROM Assessments WHERE Course_ID = ?', [courseId]);
            for(let a of assessments) {
                await db.query('INSERT INTO Grades (Student_ID, Assessment_ID, Marks_Obtained) VALUES (?, ?, NULL)', [id, a.Assessment_ID]);
            }
        }
        res.json({ message: 'Master Profile Created & Curriculum Automatically Registered' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`🚀 Pro Server V2 running on http://localhost:${PORT}`);
});