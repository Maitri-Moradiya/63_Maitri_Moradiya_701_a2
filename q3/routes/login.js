const express = require("express");
const router = express.Router();

function isAuth(req, res, next) {
  if (req.session.user) {
    next();
  } else {
    res.redirect("/login");
  }
}

router.get("/", (req, res) => {
  res.redirect("/login");
});

router.get("/login", (req, res) => {
  res.render("login", { error: null });
});

router.post("/login", (req, res) => {
  const { username, password } = req.body;

  if (username === "admin" && password === "1234") {
    req.session.user = username;
    return res.redirect("/dashboard");
  } else {
    res.render("login", { error: "Invalid username or password" });
  }
});

router.get("/dashboard", isAuth, (req, res) => {
  res.render("dashboard", { username: req.session.user });
});

router.get("/logout", (req, res) => {
  req.session.destroy(err => {
    if (err) return res.send("Error logging out");
    res.redirect("/login");
  });
});

module.exports = router;
