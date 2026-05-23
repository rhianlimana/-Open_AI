const express = require('express')
const cors = require('cors');

const bcrypt = require('bcrypt');
const session = require('express-session');
const db = require('./database.js');


const {generateAnswer} = require('./controllers/OpenAIController.js')


const app = express()

app.listen(4000, () => console.log('Listening for request on port 4000'))

app.use(cors());
app.use(express.json())
app.use(express.static('public'))

// Session middleware
app.use(session({
    secret: 'your-secret-key', // Replace with a secure secret key
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false } // Set to true if using HTTPS
  }));
  
  // Middleware to check if the user is logged in
  const requireLogin = (req, res, next) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: 'You must be logged in to access this feature.' });
    }
    next();
  };

app.post('/OpenAI/Answers', requireLogin, generateAnswer);

// Registration route
app.post('/register', async (req, res) => {
    const { username, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
  
    db.run('INSERT INTO users (username, password) VALUES (?, ?)', [username, hashedPassword], function(err) {
      if (err) {
        return res.status(400).json({ error: 'Username already exists' });
      }
      res.status(201).json({ id: this.lastID });
    });
});
  
  // Login route
app.post('/login', async (req, res) => {
    const { username, password } = req.body;

    db.get('SELECT * FROM users WHERE username = ?', [username], async (err, user) => {
        if (err || !user || !(await bcrypt.compare(password, user.password))) {
        return res.status(400).json({ error: 'Invalid username or password' });
        }

        // Store user ID in the session
        req.session.userId = user.id;
        res.status(200).json({ message: 'Login successful', redirect: '/404Bot.html' }); // Redirect to index.html after login
    });
});
  
// Logout route
app.post('/logout', (req, res) => {
    req.session.destroy(err => {
      if (err) {
        return res.status(500).json({ error: 'Could not log out, please try again.' });
      }
      res.clearCookie('connect.sid'); // Clear the session cookie
      res.status(200).json({ message: 'Logout successful', redirect: '/login.html' }); // Redirect to login.html after logout
    });
});

app.get('/deep', requireLogin, (req, res) => {
  res.sendFile(__dirname + '/public/deep.html');
});