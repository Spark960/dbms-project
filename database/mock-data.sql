-- database/02_mock_data.sql

-- 1. Insert 5 Professors
INSERT INTO Professors (Prof_ID, First_Name, Last_Name, Department, Email) VALUES
(1, 'Arun', 'Kumar', 'Computer Science', 'arun.k@university.edu'),
(2, 'Meera', 'Reddy', 'Electronics', 'meera.r@university.edu'),
(3, 'Vikram', 'Singh', 'Mathematics', 'vikram.s@university.edu'),
(4, 'Sarah', 'Thomas', 'Information Tech', 'sarah.t@university.edu'),
(5, 'Rajesh', 'Nair', 'Data Science', 'rajesh.n@university.edu');

-- 2. Insert 10 Courses
INSERT INTO Courses (Course_ID, Course_Name, Prof_ID, Credits, Max_Capacity) VALUES
(101, 'Database Management Systems', 1, 4, 60),
(102, 'Data Structures', 1, 4, 60),
(103, 'Digital Logic Design', 2, 3, 50),
(104, 'Microprocessors', 2, 3, 50),
(105, 'Linear Algebra', 3, 3, 40),
(106, 'Probability & Statistics', 3, 3, 40),
(107, 'Web Technologies', 4, 4, 60),
(108, 'Computer Networks', 4, 4, 60),
(109, 'Machine Learning', 5, 4, 50),
(110, 'Deep Learning', 5, 4, 50);

-- 3. Insert Students (You can generate 500 of these from Mockaroo and paste them here)
-- Here are 5 to start the script:
INSERT INTO Students (Student_ID, First_Name, Last_Name, Branch, Enrollment_Year) VALUES
(1001, 'Rahul', 'Sharma', 'CCE', 2024),
(1002, 'Priya', 'Patel', 'CSE', 2024),
(1003, 'Amit', 'Verma', 'ECE', 2023),
(1004, 'Sneha', 'Rao', 'CCE', 2024),
(1005, 'Karan', 'Gupta', 'IT', 2023);

-- 4. THE MAGIC TRICK: Generate 500+ Grades instantly
-- This randomly assigns marks to students for various courses without breaking foreign keys.
INSERT INTO Grades (Grade_ID, Student_ID, Course_ID, Semester, Marks)
SELECT 
    ROW_NUMBER() OVER (ORDER BY s.Student_ID) AS Grade_ID,
    s.Student_ID,
    c.Course_ID,
    4 AS Semester,
    ROUND((RAND() * 60) + 40, 2) AS Marks -- Random marks between 40 and 100
FROM Students s
CROSS JOIN Courses c
LIMIT 500;