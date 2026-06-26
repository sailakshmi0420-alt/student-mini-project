const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.use(cors());
app.use(express.json());

// 1. CONNECT DATABASE FIRST
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected ✅");

    // 2. START SERVER ONLY AFTER DB CONNECTS
    app.listen(5000, () => {
      console.log("Server running on port 5000");
    });
  })
  .catch((err) => console.log(err));

// routes AFTER setup
const taskRoutes = require("./routes/taskRoutes");
app.use("/api", taskRoutes);
app.use(errorHandler);

// test route
app.get("/", (req, res) => {
  res.send("Backend is running 🚀");
});