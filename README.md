# EMetrics
*Advanced Academic Telemetry & Assessment Engine*

EduMetrics is a comprehensive full-stack database application designed to strictly adhere to normalized tracking operations, providing dynamic assessment deployment and analytical dashboards tracking student performance across shifting course curriculums. 

## 🌟 Key Features
- **Strict 5-Table Normalization**: Ensures rigid data integrity without bloating, avoiding complex routing variables by actively tracking ungraded components using strict native `.NULL` arrays!
- **Dynamic Assessment Engine**: Dynamically create `Midterms`, `Quizzes`, or `Projects` for active courses. Our database backend immediately cascades these across the active student roster without explicit relationships mapping.
- **Auto Branch Enrollment**: When a student is created in the interface, their selected major explicitly registers them to targeted, context-aware curriculums without instructor input.
- **Gaussian Telementary Metrics**: Evaluates every live grade output mathematically calculating true distribution deviations modeled natively against a `Chart.js` Gaussian line curve. 
- **Variable Grading Cutoffs**: Drag grading constraints on the fly (e.g. `An 'A' requires an 85%`) executing immediate `MySQL` `VIEW` regeneration affecting entire report cards.

---

## 🏗️ Architecture Stack
- **Frontend Layer**: `React.js`, `Vite`, `Tailwind CSS 4.0`, `Lucide Icons`, `Chart.js`
- **Logic & API Layer**: `Node.js`, `Express.js`, `CORS`
- **Database Engine**: `MySQL Core` with deployed active `CASCADE` and internal procedural routing queries.

---

## 🗄️ Database Entity Relationship 
The data schema successfully limits its environment entirely strictly bounding underneath the 5-table parameter requirement utilizing foreign key logic dynamically across tables!

```mermaid
erDiagram
    Students ||--o{ Grades : "Possesses"
    Courses ||--o{ Assessments : "Defines"
    Courses ||--o{ Grade_Cutoffs : "Restricts"
    Assessments ||--o{ Grades : "Receives"
    
    Students {
        int Student_ID PK
        varchar First_Name
        varchar Last_Name
        varchar Branch
        int Enrollment_Year
    }
    
    Courses {
        int Course_ID PK
        varchar Course_Name
        varchar Prof_Name
        int Credits
        int Max_Capacity
    }
    
    Assessments {
        int Assessment_ID PK
        int Course_ID FK
        varchar Assessment_Name
        decimal Max_Marks
        decimal Weightage
    }
    
    Grade_Cutoffs {
        int Cutoff_ID PK
        int Course_ID FK
        varchar Grade_Label
        decimal Min_Percentage
        decimal Max_Percentage
    }
    
    Grades {
        int Grade_ID PK
        int Student_ID FK
        int Assessment_ID FK
        decimal Marks_Obtained "Can be explicitly NULL meaning enrolled but ungraded"
        timestamp Date_Recorded
    }
```

## 🚀 Setup & Execution 

### Database Synchronization
1. Install an active engine (like `XAMPP` MySQL Server).
2. Execute `/database/schema.sql` completely, natively building the schemas, advanced mathematical `VIEW` variables, and the default auto-routing `Stored Procedure`.
3. Execute `/database/mock-data.sql` to instantly build a 500-user batch dynamically using robust Cross Joins compatible unconditionally with all Engine versions safely establishing `NULL` boundary conditions.

### Development Launch
To start the React frontend routing GUI:
```bash
cd frontend
npm install
npm run dev
```

To compile the active NodeJS connection socket:
```bash
cd backend
npm install
npm run dev
```

Navigate to `http://localhost:5173` locally on your machine to interact directly with the DB parameters!
