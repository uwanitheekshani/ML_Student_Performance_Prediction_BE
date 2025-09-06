import express from "express";
import axios from "axios";
import Prediction from "../models/Prediction.js";
import Student from "../models/Student.js";

const router = express.Router();

// ====================================
// 1. Bulk predict for ALL students
// ====================================
router.post("/bulk", async (req, res) => {
  try {
    const students = await Student.find();
    if (!students.length) return res.status(404).json({ message: "No students found" });

    const batchFeatures = students.map((student) => ({
      Gender: student.gender,
      Age: student.age,
      Department: student.department,
      "Attendance (%)": student.attendance_rate,
      Midterm_Score: student.midterm_score,
      Final_Score: student.final_score,
      Assignments_Avg: student.avg_assignment_score,
      Quizzes_Avg: student.quiz_avg,
      Participation_Score: student.participation,
      Projects_Score: student.projects_score,
      Study_Hours_per_Week: student.weekly_study_hours,
      Extracurricular_Activities: student.extracurricular,
      Internet_Access_at_Home: student.internet_access,
      Parent_Education_Level: student.parent_edu,
      Family_Income_Level: student.income_level,
      "Stress_Level (1-10)": student.stress_level,
      Sleep_Hours_per_Night: student.sleep_hours,
      Absences: student.absences
    }));

    // Call Python backend batch endpoint
    const pyRes = await axios.post("http://localhost:8000/predict-batch", batchFeatures);

    // Access Socket.IO instance from app.locals
    const io = req.app.locals.io;

    // Save predictions in MongoDB
    const predictions = await Promise.all(
      students.map(async (student, idx) => {
        const { predicted_grade, probabilities } = pyRes.data[idx];
        let risk = "low";
        if (predicted_grade === "F" || predicted_grade === "D") risk = "high";
        else if (predicted_grade === "C") risk = "medium";

        

        const pred = await Prediction.findOneAndUpdate(
          { student_code: student.student_code }, // 🔑 match existing record
          {
            student_id: student._id,
            full_name: student.full_name,
            student_code: student.student_code,
            predicted_grade,
            probability: probabilities ? probabilities[predicted_grade] : 0,
            probabilities: probabilities || {},
            risk_level: risk,
            shap: {},
            createdAt: new Date(),
          },
          { new: true, upsert: true } // ✅ update if exists, else insert
        );

        // Emit event if high-risk
        if (risk === "high") {
          io.emit("high-risk-alert", {
            student_id: pred.student_id,
            full_name: pred.full_name,
            predicted_grade: pred.predicted_grade,
            risk_level: pred.risk_level,
          });
        }

        return pred;
      })
    );

    res.json(predictions);
  } catch (err) {
    console.error("Bulk prediction error:", err.message);
    res.status(500).json({ message: "Bulk prediction failed" });
  }
});

// ====================================
// 2. Predict for a student by ID
// ====================================
router.post("/:id", async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: "Student not found" });

    const features = {
      Gender: student.gender,
      Age: student.age,
      Department: student.department,
      "Attendance (%)": student.attendance_rate,
      Midterm_Score: student.midterm_score,
      Final_Score: student.final_score,
      Assignments_Avg: student.avg_assignment_score,
      Quizzes_Avg: student.quiz_avg,
      Participation_Score: student.participation,
      Projects_Score: student.projects_score,
      Study_Hours_per_Week: student.weekly_study_hours,
      Extracurricular_Activities: student.extracurricular,
      Internet_Access_at_Home: student.internet_access,
      Parent_Education_Level: student.parent_edu,
      Family_Income_Level: student.income_level,
      "Stress_Level (1-10)": student.stress_level,
      Sleep_Hours_per_Night: student.sleep_hours,
      Absences: student.absences
    };

    const pyRes = await axios.post("http://localhost:8000/predict", {
      data: features,
    });

    const { predicted_grade, probabilities } = pyRes.data;

    let risk = "low";
    if (predicted_grade === "F" || predicted_grade === "D") risk = "high";
    else if (predicted_grade === "C") risk = "medium";

    

    const prediction = await Prediction.findOneAndUpdate(
      { student_code: student.student_code }, // 🔑 check for duplicate
      {
        student_id: student._id,
        full_name: student.full_name,
        student_code: student.student_code,
        predicted_grade,
        probability: probabilities ? probabilities[predicted_grade] : 0,
        probabilities: probabilities || {},
        risk_level: risk,
        shap: {},
        createdAt: new Date(),
      },
      { new: true, upsert: true } // ✅ update existing or insert
    );

    // Emit high-risk alert if applicable
    if (risk === "high") {
      const io = req.app.locals.io;
      io.emit("high-risk-alert", {
        student_id: prediction.student_id,
        full_name: prediction.full_name,
        predicted_grade: prediction.predicted_grade,
        risk_level: prediction.risk_level,
      });
    }

    res.json(prediction);
  } catch (err) {
    console.error("Prediction error:", err.response?.data || err.message);
    res.status(500).json({ message: "Prediction failed", error: err.response?.data || err.message });
  }
});

// ====================================
// 3. Get predictions (optional risk filter)
// ====================================
router.get("/", async (req, res) => {
  try {
    const { risk } = req.query;
    const query = risk ? { risk_level: new RegExp(`^${risk}$`, "i") } : {};
    const preds = await Prediction.find(query).sort({ createdAt: -1 });
    res.json(preds);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch predictions" });
  }
});

export default router;

