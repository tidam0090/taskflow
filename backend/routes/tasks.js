import { Router } from "express";
import mongoose from "mongoose";
import Task from "../models/Task.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);

function validateTaskInput(body, partial = false) {
  const errors = {};
  if (!partial || body.title !== undefined) {
    if (typeof body.title !== "string" || !body.title.trim()) errors.title = "Title is required.";
    else if (body.title.trim().length > 120) errors.title = "Title must be 120 characters or fewer.";
  }
  if (body.description !== undefined &&
      (typeof body.description !== "string" || body.description.length > 1000))
    errors.description = "Description must be 1,000 characters or fewer.";
  if (body.dueDate !== undefined && body.dueDate !== null && body.dueDate !== "") {
    if (Number.isNaN(Date.parse(body.dueDate))) errors.dueDate = "Enter a valid due date.";
  }
  if (body.isCompleted !== undefined && typeof body.isCompleted !== "boolean")
    errors.isCompleted = "Completion status must be true or false.";
  return errors;
}

router.get("/", async (req, res, next) => {
  try {
    const tasks = await Task.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ tasks });
  } catch (error) { next(error); }
});

router.post("/", async (req, res, next) => {
  try {
    const errors = validateTaskInput(req.body);
    if (Object.keys(errors).length) return res.status(400).json({ message: "Please check the task details.", errors });
    const task = await Task.create({
      user: req.user._id,
      title: req.body.title.trim(),
      description: req.body.description?.trim() || "",
      dueDate: req.body.dueDate || null
    });
    res.status(201).json({ task });
  } catch (error) { next(error); }
});

router.put("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid task ID." });
    const errors = validateTaskInput(req.body, true);
    if (Object.keys(errors).length) return res.status(400).json({ message: "Please check the task details.", errors });

    const updates = {};
    for (const key of ["title", "description", "dueDate", "isCompleted"]) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }
    if (updates.title !== undefined) updates.title = updates.title.trim();
    if (updates.description !== undefined) updates.description = updates.description.trim();
    if (updates.dueDate === "") updates.dueDate = null;

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id }, { $set: updates },
      { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json({ message: "Task not found." });
    res.json({ task });
  } catch (error) { next(error); }
});

router.patch("/:id/complete", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid task ID." });
    if (typeof req.body.isCompleted !== "boolean")
      return res.status(400).json({ message: "isCompleted must be true or false." });
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { $set: { isCompleted: req.body.isCompleted } }, { new: true }
    );
    if (!task) return res.status(404).json({ message: "Task not found." });
    res.json({ task });
  } catch (error) { next(error); }
});

router.delete("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid task ID." });
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ message: "Task not found." });
    res.status(200).json({ message: "Task deleted successfully.", deletedId: task._id });
  } catch (error) { next(error); }
});

export default router;
