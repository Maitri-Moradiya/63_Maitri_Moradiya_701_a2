const express = require("express");
const session = require("express-session");
const RedisStore = require("connect-redis").default;
const Redis = require("ioredis");
const path = require("path");

const app = express();
const PORT = 3000;

// Redis client
let redisClient = new Redis();

// Middleware
app.use(express.urlencoded({ extended: true }));

// Set view engine EJS
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Session configuration
app.use(
  session({
    store: new RedisStore({ client: redisClient }),
    secret: "mysecretkey",
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, maxAge: 1000 * 60 * 5 }, // 5 minutes
  })
);

app.get("/", (req, res) => {
  if (req.session.username) {
    res.render("dashboard", { username: req.session.username });
  } else {
    res.render("login");
  }
});

app.post("/login", (req, res) => {
  const { username, password } = req.body;

  if (username === "admin" && password === "123") {
    req.session.username = username;
    return res.redirect("/");
  }
  res.render("login", { error: "Invalid credentials" });
});

app.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/");
  });
});

app.listen(PORT, () => {
  console.log('Server running at http://localhost:${PORT}');
});