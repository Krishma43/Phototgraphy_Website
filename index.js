const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
const app = express();
const port = 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Serve static files
app.use('/html', express.static(path.join(__dirname, 'html')));
app.use('/css', express.static(path.join(__dirname, 'css')));
app.use('/js', express.static(path.join(__dirname, 'js')));
app.use('/images', express.static(path.join(__dirname, 'images')));
app.use('/portfolio', express.static(path.join(__dirname, 'portfolio')));

// Connect to PostgreSQL
const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'Boundless_Moments',
  password: 'krishmabhandari_',
  port: 5432,
});


// --- API ROUTES ---
// Contact Routes
app.get('/api/contact', (req, res) => {
  res.status(200).json([]);
});

app.post('/api/contact', (req, res) => {
  const { first_name, last_name, email, message } = req.body;

  pool.query(
    'INSERT INTO contact (first_name, last_name, email, message) VALUES ($1, $2, $3, $4)',
    [first_name, last_name, email, message],
    (err, result) => {
      if (err) {
        console.error(err);
        res.status(500).send('Error inserting data');
      } else {
        res.send('Contact form submitted successfully');
      }
    }
  );
});

// Admin Login Routes
app.get('/admin/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'html', 'admin-login.html'));
});

app.post('/admin/login', async (req, res) => {
  const { username, email, password } = req.body;
   console.log('Received:', username, email, password);
  try {
    const result = await pool.query(
      'SELECT * FROM admin_user WHERE username = $1 AND email = $2 AND password = $3',
      [username, email, password]
    );

    if (result.rows.length > 0) {
      res.status(200).json({ success: true, message: 'Login successful' });
    } else {
      res.status(401).json({ success: false, message: 'Invalid username, email, or password' });
    }
  } catch (err) {
    console.error('Database error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Admin Inquiries Route
app.get('/admin/inquiries', (req, res) => {
  pool.query(
    `SELECT first_name, last_name, email, message, created_at
     FROM contact
     ORDER BY id DESC`,
    (err, result) => {
      if (err) {
        console.error('Error fetching inquiries:', err);
        res.status(500).json({ error: 'Error fetching inquiries' });
      } else {
        res.json(result.rows);
      }
    }
  );
});

// Get all portfolio items
app.get('/admin/portfolio', (req, res) => {
  pool.query('SELECT * FROM portfolio ORDER BY id DESC', (err, result) => {
    if (err) {
      console.error('Error fetching portfolio:', err);
      res.status(500).send('Server error');
    } else {
      res.json(result.rows);
    }
  });
});
// DELETE portfolio item by ID
app.delete('/api/portfolio/:id', (req, res) => {
  const id = req.params.id;
  // Find the portfolio item to get image path
  pool.query('SELECT image FROM portfolio WHERE id = $1', [id], (err, result) => {
    if (err) return res.status(500).json({ error: 'Database error' });

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Portfolio item not found' });
    }

    const imagePath = result.rows[0].image; // e.g. "/portfolio/img-abc123.jpg"
    const fullPath = path.join(__dirname, imagePath);

    // Delete image file from disk
    fs.unlink(fullPath, (fsErr) => {
      if (fsErr) {
        console.error('Error deleting image file:', fsErr);
      }

      // Delete DB entry
      pool.query('DELETE FROM portfolio WHERE id = $1', [id], (dbErr) => {
        if (dbErr) {
          return res.status(500).json({ error: 'Failed to delete portfolio item from DB' });
        }
        res.json({ message: 'Portfolio item deleted successfully' });
      });
    });
  });
});
app.post('/api/portfolio', (req, res) => {
  const { title, description, image_base64 } = req.body;

  if (!title || !description || !image_base64) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const matches = image_base64.match(/^data:(image\/.+);base64,(.+)$/);
  if (!matches || matches.length !== 3) {
    return res.status(400).json({ error: 'Invalid image format' });
  }

  const ext = matches[1].split('/')[1]; // jpg or png
  const base64Data = matches[2];
  const shortId = Math.random().toString(36).substring(2, 8);
const filename = `img-${shortId}.${ext}`;
  const savePath = path.join(__dirname, 'portfolio', filename);

  fs.writeFile(savePath, base64Data, 'base64', (err) => {
    if (err) {
      console.error('Error saving image:', err);
      return res.status(500).json({ error: 'Failed to save image' });
    }
    const imageURL = `/portfolio/${filename}`;
    const sql = 'INSERT INTO portfolio (title, image, description) VALUES ($1, $2, $3)';
    const values = [title, imageURL, description];
    pool.query(sql, values, (err) => {
      if (err) {
        console.error('Error inserting portfolio:', err);
        return res.status(500).json({ error: 'Server error inserting portfolio' });
      }
      res.status(200).json({ message: 'Portfolio item added' });
    });
  });
});
// Start the server
app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});