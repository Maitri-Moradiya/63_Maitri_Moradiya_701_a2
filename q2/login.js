const express = require('express');
const session = require('express-session');
const FileStore = require('session-file-store')(session);
const bodyParser = require('body-parser');
const path = require('path');
const app = express();
const PORT = 3000;
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(bodyParser.urlencoded({ extended: false }));

app.use(session({
  store: new FileStore(),
  secret: 'mysecret',
  resave: false,
  saveUninitialized: true
}));

const USER = { username: 'maitri', password: 'maitri1234' };


app.get('/', (req, res) => {
  if (req.session.loggedIn) {
    res.send(`
      <h2>Welcome ${req.session.username}</h2>
      <p style="color: green;">Login successful!</p>
    `);
  } else {
    res.redirect('/login');
  }
});

app.get('/login', (req, res) => {
  res.render('loginpage', { error: null, success: null });
});

app.post('/login', (req, res) => {
  const { username, password } = req.body;

  if (username === USER.username && password === USER.password) {
    req.session.loggedIn = true;
    req.session.username = username;

    res.render('loginpage', { error: null, success: 'Login successful!' });
  } else {
    res.render('loginpage', { error: 'Invalid username or password', success: null });
  }
});


app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
