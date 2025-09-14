const express = require('express');
const { Pool } = require('pg');
const multer = require('multer');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Multer pro upload obrázků
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'public/images'),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

// PostgreSQL připojení
const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT
});

// Test DB
pool.query('SELECT NOW()', (err, res) => {
  if (err) console.error('Chyba DB:', err);
  else console.log('DB OK:', res.rows[0]);
});

// GET všechny recepty
app.get('/recipes', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM recipes ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
    console.error('Chyba při načítání receptů:', err);
    res.status(500).json({ error: err.message });
  }
});

// POST nový recept s obrázkem
app.post('/recipes', upload.single('image'), async (req, res) => {
  const { name, ingredients, instructions } = req.body;
  let image_url = '';

  if (!name || !ingredients || !instructions) {
    return res.status(400).json({ error: 'Vyplň všechny položky!' });
  }

  if (req.file) image_url = '/images/' + req.file.filename;

  try {
    const result = await pool.query(
      `INSERT INTO recipes(name, ingredients, instructions, image_url, rating, votes)
       VALUES($1, $2, $3, $4, 0, 0) RETURNING *`,
      [name, ingredients, instructions, image_url]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Chyba při vkládání receptu:', err);
    res.status(500).json({ error: err.message });
  }
});

// PUT hodnocení receptu
app.put('/recipes/:id/rate', async (req, res) => {
  const { id } = req.params;
  const { rating } = req.body;

  if (!rating || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Hodnocení musí být 1-5' });
  }

  try {
    const recipeRes = await pool.query('SELECT rating, votes FROM recipes WHERE id=$1', [id]);
    if (recipeRes.rows.length === 0) return res.status(404).json({ error: 'Recept nenalezen' });

    const { rating: oldRating, votes: oldVotes } = recipeRes.rows[0];
    const newVotes = oldVotes + 1;
    const newRating = ((oldRating * oldVotes) + rating) / newVotes;

    const updateRes = await pool.query(
      'UPDATE recipes SET rating=$1, votes=$2 WHERE id=$3 RETURNING *',
      [newRating, newVotes, id]
    );

    res.json(updateRes.rows[0]);
  } catch (err) {
    console.error('Chyba při hodnocení:', err);
    res.status(500).json({ error: err.message });
  }
});

// Statické soubory
app.use(express.static(path.join(__dirname, 'public')));

// Fallback pro SPA – zachytí všechny nenalezené cesty
app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => console.log(`Server běží na http://localhost:${PORT}`));
