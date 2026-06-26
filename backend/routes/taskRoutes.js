const express = require("express");
const router = express.Router();
const Task = require("../models/Task");

// CREATE task
router.post("/tasks", async (req, res) => {
  try {
    const { title, description, priority, status } = req.body;

    // Server-side validation
    if (!title || !title.trim()) {
      return res.status(400).json({
        message: "Title is required",
      });
    }

    if (!description || !description.trim()) {
      return res.status(400).json({
        message: "Description is required",
      });
    }

    const task = await Task.create({
      title,
      description,
      priority,
      status,
    });

    res.status(201).json(task);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

// GET all tasks
router.get("/tasks", async (req, res) => {
  try {
    const tasks = await Task.find();
    res.json(tasks);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Failed to fetch tasks",
    });
  }
});
// ADD SAMPLE TASK
router.get("/add-sample", async (req, res) => {
  const task = await Task.create({
    title: "Setup Backend API",
    description: "Create CRUD APIs using Express and MongoDB",
    status: "In Progress",
  });

  res.json(task);
});

// UPDATE task
router.put("/tasks/:id", async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    res.json(task);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Failed to update task",
    });
  }
});

// DELETE task
router.delete("/tasks/:id", async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    res.json({
      message: "Task deleted successfully",
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Failed to delete task",
    });
  }
});

module.exports = router;