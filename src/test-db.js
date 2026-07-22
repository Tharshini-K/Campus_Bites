const mysql = require('mysql2/promise');

const config = {
  host: 'campusbites.c6xgyeq2mxi7.us-east-1.rds.amazonaws.com',
  user: 'admin',
  password: 'Tarun123', // Replace with your RDS password if needed
  connectTimeout: 10000 // 10 seconds timeout
};

async function createDatabaseAndTable() {
  try {
    // First connect without specifying database
    const connection = await mysql.createConnection({
      host: config.host,
      user: config.user,
      password: config.password,
      connectTimeout: config.connectTimeout
    });

    console.log('Connected to RDS.');

    // Create database if it doesn't exist
    await connection.query('CREATE DATABASE IF NOT EXISTS campus_bites');
    console.log('Database created.');

    // Switch to the database
    await connection.query('USE campus_bites');

    // Create table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        phone VARCHAR(20),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    console.log('Users table created successfully.');
    await connection.end();
  } catch (error) {
    console.error('Setup failed:', error.message);
  }
}

createDatabaseAndTable();
