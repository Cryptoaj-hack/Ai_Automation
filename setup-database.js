/**
 * Database Setup and Test Script
 * 
 * This script will:
 * 1. Test database connection
 * 2. Initialize database schema (if needed)
 * 3. Create test data
 * 4. Verify everything works
 */

const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');
require('dotenv').config();

// ANSI color codes for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSection(title) {
  log('\n' + '='.repeat(60), 'cyan');
  log(`  ${title}`, 'cyan');
  log('='.repeat(60), 'cyan');
}

async function main() {
  log('\n🚀 AI Ads Platform - Database Setup & Test', 'bright');
  
  // Parse database URL or construct from individual variables
  let connectionConfig;
  
  if (process.env.DATABASE_URL) {
    connectionConfig = { connectionString: process.env.DATABASE_URL };
    log(`\n✓ Using DATABASE_URL connection`, 'green');
  } else if (process.env.DB_HOST) {
    connectionConfig = {
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      database: process.env.DB_NAME || 'ai_ads',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD,
    };
    log(`\n✓ Using individual DB_* environment variables`, 'green');
  } else {
    log('\n❌ No database configuration found in .env file', 'red');
    log('\nPlease set either:', 'yellow');
    log('  DATABASE_URL=postgresql://user:password@host:5432/database', 'yellow');
    log('Or:', 'yellow');
    log('  DB_HOST=localhost', 'yellow');
    log('  DB_PORT=5432', 'yellow');
    log('  DB_NAME=ai_ads', 'yellow');
    log('  DB_USER=postgres', 'yellow');
    log('  DB_PASSWORD=your_password', 'yellow');
    process.exit(1);
  }

  const pool = new Pool(connectionConfig);

  try {
    // Test connection
    logSection('Step 1: Testing Database Connection');
    
    const result = await pool.query('SELECT version()');
    log('\n✅ Successfully connected to PostgreSQL!', 'green');
    log(`\nDatabase Version:`, 'cyan');
    log(`  ${result.rows[0].version}`, 'blue');

    // Check if schema exists
    logSection('Step 2: Checking Database Schema');
    
    const tableCheck = await pool.query(`
      SELECT COUNT(*) as count 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name = 'users'
    `);

    const tablesExist = parseInt(tableCheck.rows[0].count) > 0;

    if (tablesExist) {
      log('\n✅ Database schema already exists', 'green');
      
      // Count tables
      const allTables = await pool.query(`
        SELECT COUNT(*) as count 
        FROM information_schema.tables 
        WHERE table_schema = 'public'
      `);
      
      log(`\n📊 Found ${allTables.rows[0].count} tables in database`, 'cyan');
      
      // List some key tables
      const keyTables = await pool.query(`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        ORDER BY table_name 
        LIMIT 10
      `);
      
      log('\nSample tables:', 'cyan');
      keyTables.rows.forEach(row => {
        log(`  • ${row.table_name}`, 'blue');
      });
      
      if (allTables.rows[0].count > 10) {
        log(`  ... and ${parseInt(allTables.rows[0].count) - 10} more`, 'blue');
      }

    } else {
      log('\n⚠️  Database schema does not exist', 'yellow');
      log('\nWould you like to initialize the schema now?', 'yellow');
      log('This will create all necessary tables.', 'yellow');
      
      // Check if SQL files exist
      const sqlFiles = [
        'database/init/01_create_schema.sql',
        'database/init/02_create_advanced_tables.sql',
        'database/init/03_seed_data.sql',
      ];

      const missingFiles = sqlFiles.filter(file => !fs.existsSync(file));
      
      if (missingFiles.length > 0) {
        log('\n❌ Required SQL files not found:', 'red');
        missingFiles.forEach(file => log(`  • ${file}`, 'red'));
        log('\nPlease ensure you have the database/init/ folder with SQL files.', 'yellow');
        process.exit(1);
      }

      log('\nFound SQL initialization files:', 'green');
      sqlFiles.forEach(file => log(`  ✓ ${file}`, 'green'));

      // Auto-initialize in non-interactive mode
      log('\n🔧 Initializing database schema...', 'yellow');

      for (const sqlFile of sqlFiles) {
        log(`\nExecuting ${path.basename(sqlFile)}...`, 'cyan');
        const sql = fs.readFileSync(sqlFile, 'utf8');
        
        try {
          await pool.query(sql);
          log(`✓ Successfully executed ${path.basename(sqlFile)}`, 'green');
        } catch (error) {
          log(`✗ Error executing ${path.basename(sqlFile)}:`, 'red');
          log(`  ${error.message}`, 'red');
          throw error;
        }
      }

      log('\n✅ Database schema initialized successfully!', 'green');
    }

    // Test data access
    logSection('Step 3: Testing Data Access');

    const userCount = await pool.query('SELECT COUNT(*) as count FROM users');
    log(`\n📊 Users in database: ${userCount.rows[0].count}`, 'cyan');

    const campaignCount = await pool.query('SELECT COUNT(*) as count FROM campaigns');
    log(`📊 Campaigns in database: ${campaignCount.rows[0].count}`, 'cyan');

    // Test admin user
    const adminUser = await pool.query(`
      SELECT id, email, name, role 
      FROM users 
      WHERE email = 'admin@ai-ads.com' 
      LIMIT 1
    `);

    if (adminUser.rows.length > 0) {
      log('\n✅ Default admin user found:', 'green');
      log(`  Email: ${adminUser.rows[0].email}`, 'blue');
      log(`  Name: ${adminUser.rows[0].name}`, 'blue');
      log(`  Role: ${adminUser.rows[0].role}`, 'blue');
      log(`  Password: admin123 (change in production!)`, 'yellow');
    }

    // Test database abstraction layer
    logSection('Step 4: Testing Database Abstraction Layer');

    try {
      const { createDatabaseFromEnv } = require('./shared/database/dist/index.js');
      const db = createDatabaseFromEnv();
      
      log('\n✅ Database abstraction layer loaded successfully', 'green');
      
      // Test a simple query
      const users = await db.select('users', { limit: 3 });
      log(`\n✓ Successfully queried ${users.length} users using abstraction layer`, 'green');
      
    } catch (error) {
      log('\n⚠️  Database abstraction layer not built yet', 'yellow');
      log('   Run: cd shared/database && npm install && npm run build', 'yellow');
    }

    // Success summary
    logSection('✅ Setup Complete!');

    log('\nYour database is ready to use!', 'green');
    log('\n📚 Next Steps:', 'cyan');
    log('\n1. Start a service:', 'yellow');
    log('   cd services/users-service', 'blue');
    log('   npm install', 'blue');
    log('   npm run dev', 'blue');
    
    log('\n2. Test authentication:', 'yellow');
    log('   POST http://localhost:3001/auth/register', 'blue');
    log('   POST http://localhost:3001/auth/login', 'blue');
    
    log('\n3. Access admin account:', 'yellow');
    log('   Email: admin@ai-ads.com', 'blue');
    log('   Password: admin123', 'blue');
    
    log('\n4. View documentation:', 'yellow');
    log('   QUICK_START.md', 'blue');
    log('   MIGRATION_COMPLETE.md', 'blue');
    log('   DATABASE_ABSTRACTION_GUIDE.md', 'blue');

    log('\n🎉 Happy coding!\n', 'green');

  } catch (error) {
    log('\n❌ Error:', 'red');
    log(`  ${error.message}`, 'red');
    
    if (error.code === 'ECONNREFUSED') {
      log('\n💡 Troubleshooting:', 'yellow');
      log('  • Is PostgreSQL running?', 'yellow');
      log('  • Check your connection settings in .env', 'yellow');
      log('  • Verify host, port, username, and password', 'yellow');
    }
    
    process.exit(1);
  } finally {
    await pool.end();
  }
}

// Run the script
main().catch(console.error);
