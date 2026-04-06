# EduMetrics V2: System Architecture & Technical Specification

## 1. Executive Summary
EduMetrics V2 is a full-stack academic grading and student telemetry platform specifically engineered to meet strict database design constraints. Built around an ecosystem limited to exactly **5 normalized tables**, the system intelligently utilizes mathematically advanced SQL `VIEW` structures, `Stored Procedures`, and a strict middle-ware backend checking layer to safely map out dynamically scalable course arrays. 

This document serves as the absolute blueprint spanning the MySQL foundation, the NodeJS routing structure, and the React/Tailwind Telemetry Visualizer UI.

---

## 2. Global Constraints & Limitations Met
1. **5-Table Schema Limit:** The database strictly leverages 5 relational mapping tables without creating bridging entities like `Active_Enrollments` or `Active_Teachers`.
2. **500 Entity Batch Population:** Handled via a 3D generic `CROSS JOIN` script capable of spawning 500 valid entries safely on any SQL engine.
3. **Dynamic Grading Matrix:** Instructors can invent new assessments dynamically without blowing up rigid tables, cascading the items to the entire student body visually.
4. **Grading Topological Adjustments:** "A", "B", "C" thresholds are not hard-coded constants; they exist in the DB and can be modified.

---

## 3. Database Topology (MySQL Core)

### Entity Relationship Model
```mermaid
erDiagram
    Students ||--o{ Grades : "Mapped to"
    Courses ||--o{ Assessments : "Composed of"
    Courses ||--o{ Grade_Cutoffs : "Restricted by"
    Assessments ||--o{ Grades : "Logs scores into"
    
    Students {
        int Student_ID PK
        varchar First_Name
        varchar Last_Name
        varchar Branch "CSE, ECE, CCE, IT"
        int Enrollment_Year
    }
    
    Courses {
        int Course_ID PK
        varchar Course_Name
        varchar Prof_Name
        int Credits
    }
    
    Assessments {
        int Assessment_ID PK
        int Course_ID FK
        varchar Assessment_Name
        decimal Max_Marks
        decimal Weightage "Out of 100%"
    }
    
    Grade_Cutoffs {
        int Cutoff_ID PK
        int Course_ID FK
        varchar Grade_Label "A, B, C, F"
        decimal Min_Percentage
    }
    
    Grades {
        int Grade_ID PK
        int Student_ID FK
        int Assessment_ID FK
        decimal Marks_Obtained "Crucial: Tracks NULL as ungraded state!"
    }
```

### Advanced SQL Engineering Mechanisms

#### A. The `NULL` Bypass (Stateless Enrollment)
Because we are restricted to 5 tables, we couldn't create an `Enrollments` mapping table. Instead, when a Student is enrolled into a class, the system implicitly binds `NULL` values to their `Grades` row pointing directly to the Assessment IDs. 
- A `NULL` grade does **not** signify a zero. It symbolizes active enrollment waiting for completion. The entire mathematical structure utilizes `SUM` operators that ignore `NULL` so running averages are pure.

#### B. Dynamic Running Averaging Views
The system achieves dynamic "Running Average Calculations" live purely inside SQL `VIEW` objects.
**`Student_Course_Results` VIEW:**
This is the master calculation array.
1. It looks at a student's active graded assessments where `Marks_Obtained IS NOT NULL`.
2. Formula applied natively: `SUM((Marks_Obtained / Max_Marks) * Weightage) / SUM(Weightage) * 100`.
3. If an assessment is completed, the denominator shifts, mathematically representing a 'Running CGPA' up to the present date!
4. It performs a parallel cross-check `JOIN` against the `Grade_Cutoffs` bound limits and spits out whether they are tracking an `A` or `F`.

#### C. Embedded `EnrollNewStudent` Stored Procedure
A baseline SQL transaction boundary ensuring when `Students` are directly inserted procedurally, their bounds are validated securely.

---

## 4. API Infrastructure (Node.js & Express)

The backend handles the violent logic parsing scaling beyond raw SQL constraints. It acts as the interceptor.

### Analytics Endpoints
- **`GET /api/stats`**: Summons total students, total courses across the ecosystem, and merges the global Average CGPA.
- **`GET /api/analytics`**: Summons exactly which courses exist and maps their `Average_Marks` determining course complexity values dynamically natively.

### Configuration Endpoints
- **`POST /api/courses`**: Not only inserts the primary `.Course` details, but explicitly executes massive automated logic hooking default `Grade_Cutoffs` ('A', 'B', 'C', 'D' constraints) perfectly tied to the Course ID.
- **`PUT /api/cutoffs/:id`**: Intercepts updates to Topological boundaries enabling modifying an `A` to demand >85% instantly over all mathematical calculations.

### Validation Checking
- **`PUT /api/grades` (Max_Marks Interception)**: A server-side barricade. When an instructor attempts to post raw grades, the backend queries `SELECT Max_Marks` against the assessment target. If the payload indicates marks physically impossible according to the system boundaries (like 999), it throws an explicit `400 Error`. It refuses to pollute the MySQL math matrix.

### Automated Systemic Mapping
- **`POST /api/students` (Branch Mass Registration)**: If a student is flagged as `CSE`, the Node server recognizes the major. It automatically queries the DB looking for targeted core curriculum (`DS` & `DBMS`), looping dynamically to bind their `NULL` tracking grades automatically onto the exact isolated target domains. 
- **`POST /api/courses/:id/enroll-branch`**: Enrolls an entire class base instantly to a requested course looping massive arrays dropping explicit `NULL` states scaling populations without human intervention.

---

## 5. Client Facing Telemetry Interface (React V18)

The User Interface consists of a heavily engineered aesthetic wrapping dynamic routing operations utilizing **Chart.js** and **Tailwind CSS 4.0**.

### 1. Dashboard Operations (Student Directory)
- **Visual Distribution Arrays**: 
    - The interface extracts raw `CGPA` elements globally and passes them into a Javascript mapping function binning them into distinct deciles (e.g., `<60`, `60-70`, etc.). It natively generates a **Gaussian Distribution Bell Curve** measuring University standards automatically!
    - Secondarily generates a Bar graph defining global Subject complexities leveraging `/api/analytics`.
- **Search & Cutoff Intercepts**: Features a physical command bar mapping real-time `onChange` tracking searches for Native IDs / Names, combined exactly with `Select` tracking `A`, `B`, `C` CGPA slice states dynamically rendering isolated UI elements globally!

### 2. Course Hub Editor
- Acts as the administrator panel for generating schema.
- **Topological Modification**: Generates a mapped list of grading constraints where `onBlur` events automatically mutate MySQL rows modifying active percentage walls.
- **Dual Enrollment Forms**: Visually distinguishes `Isolated Target Id` enrollment natively parsing explicit individuals, verses activating `Mass Branch Mapping` pulling across entire ecosystem nodes.
- **Deployment Array Form**: Unveils Assessment deployments instantly cascading updates dynamically across thousands of potential enrolled models globally. 

---

## 6. Security Protocol Recap
- **UI Bounds:** `Dashboard.jsx` explicitly binds the `<input>` element `max` attributes dynamically tracking database payload boundaries. The UI physically suppresses over-typing.
- **Implicit SQL Validation:** The backend physically maps a secondary verification wall explicitly protecting database calculation logic arrays in case UI is bypassed. 
- **CASCADE Protection:** Deep-layered `ON DELETE CASCADE` properties ensure modifying or destroying courses eliminates downstream Assessment arrays seamlessly without stranding orphan components inside `Grades`.
