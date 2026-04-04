-- database/02_mock_data.sql
USE `student-analytics`;

-- 1. Insert 10 Courses (Strict Domain Separation)
INSERT INTO Courses (Course_ID, Course_Name, Prof_Name, Credits, Max_Capacity) VALUES
(101, 'Database Management Systems', 'Arun Kumar', 4, 60), -- CSE
(102, 'Data Structures', 'Arun Kumar', 4, 60), -- CSE
(103, 'Digital Logic Design', 'Meera Reddy', 3, 50), -- ECE
(104, 'Microprocessors', 'Meera Reddy', 3, 50), -- ECE
(105, 'Linear Algebra', 'Vikram Singh', 3, 40), -- CCE
(106, 'Probability & Statistics', 'Vikram Singh', 3, 40), -- CCE
(107, 'Web Technologies', 'Sarah Thomas', 4, 60), -- IT
(108, 'Computer Networks', 'Sarah Thomas', 4, 60), -- IT
(109, 'Machine Learning', 'Rajesh Nair', 4, 50), -- GEN Core
(110, 'Deep Learning', 'Rajesh Nair', 4, 50); -- GEN Core

INSERT INTO Grade_Cutoffs (Course_ID, Grade_Label, Min_Percentage, Max_Percentage)
SELECT Course_ID, 'A', 90, 100 FROM Courses;
INSERT INTO Grade_Cutoffs (Course_ID, Grade_Label, Min_Percentage, Max_Percentage)
SELECT Course_ID, 'B', 80, 89.99 FROM Courses;
INSERT INTO Grade_Cutoffs (Course_ID, Grade_Label, Min_Percentage, Max_Percentage)
SELECT Course_ID, 'C', 70, 79.99 FROM Courses;
INSERT INTO Grade_Cutoffs (Course_ID, Grade_Label, Min_Percentage, Max_Percentage)
SELECT Course_ID, 'D', 60, 69.99 FROM Courses;

-- 3. Assessments
INSERT INTO Assessments (Assessment_ID, Course_ID, Assessment_Name, Max_Marks, Weightage)
SELECT (Course_ID * 10) + 1, Course_ID, 'Midterm', 100, 30 FROM Courses;
INSERT INTO Assessments (Assessment_ID, Course_ID, Assessment_Name, Max_Marks, Weightage)
SELECT (Course_ID * 10) + 2, Course_ID, 'Assignment', 100, 20 FROM Courses;
INSERT INTO Assessments (Assessment_ID, Course_ID, Assessment_Name, Max_Marks, Weightage)
SELECT (Course_ID * 10) + 3, Course_ID, 'Final Exam', 100, 50 FROM Courses;

-- 4. Insert 500 Students safely on any MySQL version
INSERT INTO Students (Student_ID, First_Name, Last_Name, Branch, Enrollment_Year)
SELECT 
    1000 + @row := @row + 1 AS Student_ID,
    CONCAT('Student', @row) AS First_Name,
    'Doe' AS Last_Name,
    CASE WHEN @row % 4 = 0 THEN 'CSE' WHEN @row % 4 = 1 THEN 'ECE' WHEN @row % 4 = 2 THEN 'IT' ELSE 'CCE' END AS Branch,
    2024 AS Enrollment_Year
FROM 
    (SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9 UNION SELECT 10) t1,
    (SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9 UNION SELECT 10) t2,
    (SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5) t3,
    (SELECT @row:=0) init
LIMIT 500;

-- 5. Strict Structural Assignment Engine (Graded entries)
-- Instead of randomness across all Courses, logically assign them by branch rules!
INSERT INTO Grades (Student_ID, Assessment_ID, Marks_Obtained)
SELECT 
    s.Student_ID,
    a.Assessment_ID,
    CASE WHEN RAND() > 0.15 THEN ROUND((RAND() * 50) + 50, 2) ELSE NULL END AS Marks_Obtained 
FROM Students s
JOIN Assessments a ON a.Course_ID IN (
    -- Primary Core specific to Branches
    CASE s.Branch WHEN 'CSE' THEN 101 WHEN 'ECE' THEN 103 WHEN 'IT' THEN 107 WHEN 'CCE' THEN 105 END,
    -- Secondary Core specific to Branches
    CASE s.Branch WHEN 'CSE' THEN 102 WHEN 'ECE' THEN 104 WHEN 'IT' THEN 108 WHEN 'CCE' THEN 106 END,
    -- General Core across all branches pseudo-randomized
    109 + (s.Student_ID % 2)
)
WHERE s.Student_ID BETWEEN 1001 AND 1400;

-- 6. Blank Enrollments (No Grades Yet for fresh batch)
INSERT INTO Grades (Student_ID, Assessment_ID, Marks_Obtained)
SELECT 
    s.Student_ID,
    a.Assessment_ID,
    NULL
FROM Students s
JOIN Assessments a ON a.Course_ID IN (
    CASE s.Branch WHEN 'CSE' THEN 101 WHEN 'ECE' THEN 103 WHEN 'IT' THEN 107 WHEN 'CCE' THEN 105 END,
    CASE s.Branch WHEN 'CSE' THEN 102 WHEN 'ECE' THEN 104 WHEN 'IT' THEN 108 WHEN 'CCE' THEN 106 END,
    109 + (s.Student_ID % 2)
)
WHERE s.Student_ID > 1400;