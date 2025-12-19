const {Pool} = require('pg');
const pool = new Pool({
  host: 'localhost',
  port: 5432,
  database: 'ai_ads',
  user: 'postgres',
  password: 'Himanshi@@123'
});
pool.query('SELECT COUNT(*) FROM users').then(r => {
  console.log('Users:', r.rows[0].count);
  pool.end();
}).catch(e => {
  console.log('Error:', e.message);
  pool.end();
});
