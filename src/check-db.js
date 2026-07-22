const mysql = require('mysql2/promise');

const config = {
  host: 'campusbites.c6xgyeq2mxi7.us-east-1.rds.amazonaws.com',
  user: 'admin',
  password: 'Tarun123', // Replace with your RDS password if needed
  connectTimeout: 10000 // 10 seconds timeout
};

async function checkDatabase() {
  try {
    // Connect to the database
    const connection = await mysql.createConnection({
      ...config,
      database: 'campus_bites'
    });

    console.log('Connected to campus_bites database.');

    // Show all tables
    const [tables] = await connection.query('SHOW TABLES');
    console.log('Tables in campus_bites database:');
    tables.forEach(table => {
      console.log('- ' + Object.values(table)[0]);
    });

    // Show users table structure
    const [columns] = await connection.query('DESCRIBE users');
    console.log('\nUsers table structure:');
    columns.forEach(column => {
      console.log(`- ${column.Field}: ${column.Type} (${column.Null === 'NO' ? 'NOT NULL' : 'NULL'})`);
    });

    // Show any data in users table
    const [rows] = await connection.query('SELECT id, name, email, phone, created_at FROM users LIMIT 10');
    console.log('\nUsers in table (showing first 10):');
    if (rows.length === 0) {
      console.log('No users yet.');
    } else {
      rows.forEach(row => {
        console.log(`- ID: ${row.id}, Name: ${row.name}, Email: ${row.email}, Phone: ${row.phone}, Created: ${row.created_at}`);
      });
    }

    await connection.end();
  } catch (error) {
    console.error('Check failed:', error.message);
  }
}

checkDatabase();
