require('dotenv').config();
const mysql = require('mysql2/promise');

async function checkDatabase() {
  try {
    console.log('🔍 Checking database and tables...\n');
    
    const connection = await mysql.createConnection({
      host: process.env.DB_SERVER || 'localhost',
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || 'system',
      database: process.env.DB_NAME || 'event_handler_db'
    });

    console.log('✅ Connected to database successfully\n');

    // Check tables
    const [tables] = await connection.execute(
      `SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = ?`,
      [process.env.DB_NAME]
    );

    if (tables.length > 0) {
      console.log(`✅ Found ${tables.length} tables in database:\n`);
      tables.forEach((table, idx) => {
        console.log(`   ${idx + 1}. ${table.TABLE_NAME}`);
      });
    } else {
      console.log('❌ No tables found! Database is empty.');
      console.log('\n   Run: npm run db:migrate');
    }

    // Check User table specifically
    const [userTable] = await connection.execute(`DESCRIBE User`).catch(() => []);
    if (userTable && userTable.length > 0) {
      console.log('\n✅ User table exists with columns:');
      userTable.forEach(col => {
        console.log(`   - ${col.Field} (${col.Type})`);
      });
    }

    await connection.end();
    console.log('\n✅ Check complete');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

checkDatabase();
