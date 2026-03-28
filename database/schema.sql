-- database/01_schema.sql

CREATE TABLE Professors (
    Prof_ID INT PRIMARY KEY,
    First_Name VARCHAR(50),
    Last_Name VARCHAR(50),
    Department VARCHAR(50),
    Email VARCHAR(100)
);

CREATE TABLE Students (
    Student_ID INT PRIMARY KEY,
    First_Name VARCHAR(50),
    Last_Name VARCHAR(50),
    Branch VARCHAR(50),
    Enrollment_Year INT
);

CREATE TABLE Courses (
    Course_ID INT PRIMARY KEY,
    Course_Name VARCHAR(100),
    Prof_ID INT,
    Credits INT,
    Max_Capacity INT,
    FOREIGN KEY (Prof_ID) REFERENCES Professors(Prof_ID) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE
);

CREATE TABLE Grades (
    Grade_ID INT PRIMARY KEY,
    Student_ID INT,
    Course_ID INT,
    Semester INT,
    Marks DECIMAL(5,2),
    FOREIGN KEY (Student_ID) REFERENCES Students(Student_ID) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    FOREIGN KEY (Course_ID) REFERENCES Courses(Course_ID) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE
);