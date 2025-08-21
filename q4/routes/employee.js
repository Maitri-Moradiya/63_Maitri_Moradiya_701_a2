const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const Employee = require("../models/Employee");
const Leave = require("../models/Leave");

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "mysecret"; 


router.post("/login", async (req, res) => {
  const { empid, password } = req.body;
  const emp = await Employee.findOne({ empid });
  if (!emp) return res.status(400).json({ error: "Employee not found" });

  const valid = await bcrypt.compare(password, emp.password);
  if (!valid) return res.status(400).json({ error: "Invalid password" });

 
  const token = jwt.sign({ empid: emp.empid }, JWT_SECRET, { expiresIn: "1h" });
  res.json({ token, empid: emp.empid, name: emp.name, email: emp.email, salary: emp.salary });
});


function auth(req, res, next) {
  const token = req.headers["authorization"];
  if (!token) return res.status(401).json({ error: "No token" });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.empid = decoded.empid;
    next();
  } catch (err) {
    res.status(401).json({ error: "Invalid token" });
  }
}

router.get("/profile", auth, async (req, res) => {
  const emp = await Employee.findOne({ empid: req.empid });
  res.json(emp);
});


router.post("/leave", auth, async (req, res) => {
  const { date, reason } = req.body;
  const leave = new Leave({ empid: req.empid, date, reason });
  await leave.save();
  res.json({ message: "Leave Applied", leave });
});

router.get("/leaves", auth, async (req, res) => {
  const leaves = await Leave.find({ empid: req.empid });
  res.json(leaves);
});

router.post("/logout", (req, res) => {
  res.json({ message: "Logout successful (delete token at client)" });
});

module.exports = router;
