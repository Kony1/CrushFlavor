const express = require('express');
const app = express();
const { Pool } = require('pg');
require('dotenv').config();

const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static('public')); // frontend složka

// PostgreSQL připojení
const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT
});

// Test DB připojení
pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('Chyba DB:', err);
  } else {
    console.log('DB OK:', res.rows[0]);
  }
});

// Test endpoint
app.get('/test', (req, res) => {
  res.send('Server běží!');
});

// Add Recipe endpoint
app.post('/recipes', async (req, res) => {
  const { name, ingredients, instructions } = req.body;

  if (!name || !ingredients || !instructions) {
    return res.status(400).json({ error: 'Vyplň všechny položky!' });
  }

  try {
    const result = await pool.query(
      'INSERT INTO recipes(name, ingredients, instructions) VALUES($1, $2, $3) RETURNING *',
      [name, ingredients, instructions]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send('Chyba serveru');
  }
});

// Spuštění serveru (pouze jednou)
app.listen(PORT, () => {
  console.log(`Server běží na http://localhost:${PORT}`);
});
