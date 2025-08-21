const express = require("express");
const bcrypt = require("bcrypt");
const Employee = require("../models/Employee");
const nodemailer = require("nodemailer");

const router = express.Router();

const ADMIN = { username: "admin", password: "admin123" };

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.MY_EMAIL,     
    pass: process.env.APP_PASSWORD 
  }
});

async function sendWelcomeMail(employee) {
  await transporter.sendMail({
    from: process.env.MY_EMAIL,  
    to: employee.email,          
    subject: "Welcome to ERP System",
    text: `Hello ${employee.name},

Your account has been created in the ERP system.

Employee ID: ${employee.empid}
Password: ${employee.passwordPlain}
Salary: ${employee.salary}

Regards,
ERP Admin`
  });
}

function isAuth(req, res, next) {
  if (req.session.admin) return next();
  res.redirect("/");
}

router.get("/", (req, res) => res.render("login"));

router.post("/login", (req, res) => {
  const { username, password } = req.body;
  if (username === ADMIN.username && password === ADMIN.password) {
    req.session.admin = true;
    res.redirect("/dashboard");
  } else res.send("Invalid Admin Login");
});

router.get("/dashboard", isAuth, async (req, res) => {
  const employees = await Employee.find();
  res.render("dashboard", { employees });
});

router.get("/add", isAuth, (req, res) => res.render("addEmployee"));


router.post("/add", isAuth, async (req, res) => {
  const { name, email, salary } = req.body;
  const empid = "EMP" + Math.floor(Math.random() * 10000);
  const passwordPlain = Math.random().toString(36).slice(-6);
  const password = await bcrypt.hash(passwordPlain, 10);

  const emp = new Employee({ empid, name, email, salary, password });
  await emp.save();
  console.log(`Employee created: ${name}, Employee ID: ${empid}, Password: ${passwordPlain}`);
   

  await sendWelcomeMail({ name, email, salary, empid, passwordPlain });

  res.redirect("/dashboard");
});


router.get("/delete/:id", isAuth, async (req, res) => {
  await Employee.findByIdAndDelete(req.params.id);
  res.redirect("/dashboard");
});


router.get("/logout", (req, res) => {
  req.session.destroy(() => res.redirect("/"));
});

module.exports = router;
