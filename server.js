require("dotenv").config();
const express = require("express");
const { Pool } = require("pg");
const app = express();
app.use(express.json());
const PORT = process.env.PORT || 5000;
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
  ssl: {
    rejectUnauthorized: false,
  },
});
app.get("/", (req, res) => {
  res.send("Welcome to TRINETRA Backend 🚀");
});

app.get("/test", (req, res) => {
  res.send("This is a test route");
});

app.get("/about", (req, res) => {
  res.send("TRINETRA is an AI-powered FRA system");
});
app.post("/submit", (req, res) => {
  const data = req.body;
  console.log("Received Data:", data);
  res.json({
    message: "Data received successfully",
    yourData: data
  });
});
app.get("/users", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM users");
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Database error" });
  }
});
app.post("/users", async (req, res) => {
  try {
    const { name, email } = req.body;

    const result = await pool.query(
      "INSERT INTO users (name, email) VALUES ($1, $2) RETURNING *",
      [name, email]
    );

    res.status(201).json({
      message: "User created successfully",
      user: result.rows[0],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Database error" });
  }
});
app.post("/claims", async (req, res) => {
  try {
    const { claimant_name, village, land_area } = req.body;

    // Basic validation
    if (!claimant_name || !village) {
      return res.status(400).json({
        message: "Claimant name and village are required",
      });
    }

    const result = await pool.query(
      "INSERT INTO claims (claimant_name, village, land_area) VALUES ($1, $2, $3) RETURNING *",
      [claimant_name, village, land_area]
    );

    res.status(201).json({
      message: "Claim submitted successfully",
      claim: result.rows[0],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Database error" });
  }
});
app.get("/claims", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM claims ORDER BY id DESC");

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Database error" });
  }
});
app.put("/claims/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Allow only Approved or Rejected
    if (!["Approved", "Rejected"].includes(status)) {
      return res.status(400).json({
        message: "Status must be Approved or Rejected",
      });
    }

    const result = await pool.query(
      "UPDATE claims SET status = $1 WHERE id = $2 RETURNING *",
      [status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Claim not found" });
    }

    res.json({
      message: "Claim status updated successfully",
      claim: result.rows[0],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Database error" });
  }
});
app.delete("/claims/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      "DELETE FROM claims WHERE id = $1 RETURNING *",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Claim not found" });
    }

    res.json({
      message: "Claim deleted successfully",
      deletedClaim: result.rows[0],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Database error" });
  }
});
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
