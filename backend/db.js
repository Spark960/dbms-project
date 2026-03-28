// backend/db.js
import { createPool } from 'mysql2';

const pool = createPool({
    host: 'localhost',
    user: 'root',           // Default XAMPP MySQL user
    password: '',           // Default XAMPP MySQL password is empty
    database: 'student-analytics',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

export default pool.promise();