const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const taskRoutes = require("./routes/taskRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// TEST ROUTE (must work first)
app.get("/", (req, res) => {
  res.send("Backend is running 🚀");
});

// API ROUTES (THIS IS YOUR FIX)
app.use("/api", taskRoutes);

// MongoDB (safe)
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log("DB Error:", err.message));

const PORT = 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});