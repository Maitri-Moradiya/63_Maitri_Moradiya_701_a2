const express = require("express");
const session = require("express-session");
const bodyParser = require("body-parser");
const path = require("path");

const connectDB = require("./config/db");
const adminRoutes = require("./routes/admin");

const app = express();

// middleware for JSON + form data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// DB connection
connectDB();

// Middlewares
app.use(bodyParser.urlencoded({ extended: true }));
app.use(session({ secret: "erp_secret", resave: false, saveUninitialized: true }));
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
require("dotenv").config();
const employeeRoutes = require("./routes/employee");


app.use("/employee", employeeRoutes);
app.use("/", adminRoutes);

app.listen(3000, () => console.log("✅ ERP running on http://localhost:3000"));
