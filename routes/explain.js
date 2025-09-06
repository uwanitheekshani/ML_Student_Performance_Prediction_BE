

// routes/explain.js
import express from "express";
import axios from "axios";
import Student from "../models/Student.js";
import Prediction from "../models/Prediction.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();
const PY_BASE = process.env.PY_API_BASE || "http://localhost:8000";

/**
 * GET /api/explain/:id
 * Fetch SHAP values for a student and store in latest prediction
 */
router.get("/:id", protect, async (req, res) => {
  try {
    // 1. Get student by ID
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    // 2. Map student fields to Python API expected format
    const features = {
    Gender: student.gender,
      Age: student.age,
      Department: student.department,
      Family_Income_Level: student.income_level,
      Parent_Education_Level: student.parent_edu,
      Study_Hours_per_Week: student.weekly_study_hours,
      Sleep_Hours_per_Night: student.sleep_hours,
      "Stress_Level (1-10)": student.stress_level,
      Extracurricular_Activities: student.extracurricular,
      Internet_Access_at_Home: student.internet_access,
      "Attendance (%)": student.attendance_rate,
      Midterm_Score: student.midterm_score,
      Final_Score: student.final_score,
      Assignments_Avg: student.avg_assignment_score,
      Quizzes_Avg: student.quiz_avg,
      Participation_Score: student.participation,
      Projects_Score: student.projects_score,
      Absences: student.absences
    };

    // 3. Call FastAPI /explain endpoint
    // Note: Python expects a LIST of student features
    const { data } = await axios.post(`${PY_BASE}/explain`, [features]);

    if (!data || !Array.isArray(data) || data.length === 0) {
      return res.status(500).json({ message: "Python API returned empty response" });
    }

    const shapValues = data[0].shap || {};
    const predictedGrade = data[0].predicted_grade || null;

    // 4. Update latest prediction with SHAP values
    let latestPred = await Prediction.findOne({ student_id: student._id }).sort({ createdAt: -1 });
    if (latestPred) {
      latestPred.shap = shapValues;
      latestPred.predicted_grade = predictedGrade;
      await latestPred.save();
    }

    // 5. Return response
    res.json({
      studentId: student._id,
      shap: shapValues,
      prediction: latestPred || null
    });

  } catch (err) {
    console.error("Explain error:", err.response?.data || err.message);
    res.status(500).json({ message: "Explain failed", error: err.response?.data || err.message });
  }
});

export default router;

