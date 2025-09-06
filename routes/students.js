import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import Student from "../models/Student.js";
import Prediction from "../models/Prediction.js";
import multer from "multer";
import csv from "csv-parser";
import fs from "fs";
import path from "path";

const router = express.Router();

const upload = multer({ dest: "uploads/" });

// CSV Upload Endpoint
router.post("/upload", protect, upload.single("file"), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: "No file uploaded" });

  const filePath = path.join(process.cwd(), req.file.path);
  const studentsToInsert = [];
  const duplicateCodes = [];

  try {
    fs.createReadStream(filePath)
      .pipe(csv())
      .on("data", (row) => {
        // Ensure student_code exists and is unique in this CSV batch
        if (!row.student_code) return;

        studentsToInsert.push(row);
      })
      .on("end", async () => {
        const insertedStudents = [];

        for (const s of studentsToInsert) {
          // Check if student_code already exists
          const exists = await Student.findOne({ student_code: s.student_code });
          if (exists) {
            duplicateCodes.push(s.student_code);
            continue;
          }
          const created = await Student.create(s);
          insertedStudents.push(created);
        }

        // Remove uploaded file
        fs.unlinkSync(filePath);

        res.json({
          inserted: insertedStudents.length,
          duplicates: duplicateCodes,
          students: insertedStudents,
        });
      });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to import CSV" });
  }
});

// Get all students
router.get("/", protect, async (req, res) => {
  try {
    const students = await Student.find();
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch students" });
  }
});

// Get single student by ID
router.get("/:id", protect, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json(student);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch student" });
  }
});

// Add new student
router.post("/", protect, async (req, res) => {
  try {
    const student = await Student.create(req.body);
    res.status(201).json(student);
  } catch (err) {
    res.status(400).json({ message: "Failed to create student" });
  }
});

// Update student
router.put("/:id", protect, async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, {
      new: true, // return updated document
      runValidators: true, // validate before update
    });
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json(student);
  } catch (err) {
    res.status(400).json({ message: "Failed to update student" });
  }
});

// Delete student
router.delete("/:id", protect, async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json({ message: "Student deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete student" });
  }
});

// Get prediction history for one student
router.get("/:id/predictions", async (req, res) => {
  try {
    const history = await Prediction.find({ student_id: req.params.id }).sort({ createdAt: -1 });
    res.json(history);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch prediction history" });
  }
});

export default router;
