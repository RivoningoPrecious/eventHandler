require('dotenv').config();
const mysql = require('mysql2/promise');

async function testConnection() {
  try {
    console.log('🔄 Testing database connection...');
    console.log(`📍 Connecting to: ${process.env.DB_SERVER}:${process.env.DB_PORT}`);
    console.log(`📝 Database: ${process.env.DB_NAME}`);
    console.log(`👤 User: ${process.env.DB_USER}`);
    
    const connection = await mysql.createConnection({
      host: process.env.DB_SERVER || 'localhost',
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || 'root',
      database: process.env.DB_NAME || 'event_handler_db'
    });

    console.log('✅ Successfully connected to MySQL database!');
    
    // Test a simple query
    const result = await connection.execute('SELECT 1 as test');
    console.log('✅ Database query test passed!');
    
    await connection.end();
    console.log('✅ Connection closed successfully');
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Database connection failed:');
    console.error(`   Error: ${error.message}`);
    console.error(`   Code: ${error.code}`);
    
    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('\n   💡 This usually means:');
      console.error('      - MySQL is not running');
      console.error('      - Incorrect username or password');
      console.error('      - User does not have permission to access the database');
    } else if (error.code === 'ER_BAD_DB_ERROR') {
      console.error('\n   💡 Database does not exist. Create it first with:');
      console.error('      CREATE DATABASE event_handler_db;');
    } else if (error.code === 'ECONNREFUSED') {
      console.error('\n   💡 Connection refused. Make sure MySQL is running on:');
      console.error(`      ${process.env.DB_SERVER}:${process.env.DB_PORT}`);
    }
    
    process.exit(1);
  }
}

testConnection();
