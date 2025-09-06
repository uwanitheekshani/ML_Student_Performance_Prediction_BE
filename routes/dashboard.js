import express from "express";
import Prediction from "../models/Prediction.js";

const router = express.Router();

// Risk level counts
router.get("/risks", async (req, res) => {
  const risks = await Prediction.aggregate([
    { $group: { _id: "$risk_level", count: { $sum: 1 } } }
  ]);
  res.json(risks);
});

// Grade distribution
router.get("/grades", async (req, res) => {
  const grades = await Prediction.aggregate([
    { $group: { _id: "$predicted_grade", count: { $sum: 1 } } }
  ]);
  res.json(grades);
});

router.get("/averages", async (req, res) => {
  const averages = await Prediction.aggregate([
    {
      $lookup: {
        from: "students",
        localField: "student_id",
        foreignField: "_id",
        as: "student",
      },
    },
    { $unwind: "$student" },
    {
      $group: {
        _id: null,
        avgMidterm: { $avg: "$student.midterm_score" },
        avgFinal: { $avg: "$student.final_score" },
        avgAssignments: { $avg: "$student.avg_assignment_score" },
        avgProjects: { $avg: "$student.projects_score" },
      },
    },
  ]);
  res.json(averages[0] || {});
});



router.get("/department-stats", async (req, res) => {
  const stats = await Prediction.aggregate([
    {
      $lookup: {
        from: "students",
        localField: "student_id",
        foreignField: "_id",
        as: "student",
      },
    },
    { $unwind: "$student" },
    {
      $group: {
        _id: "$student.department",
        count: { $sum: 1 },
        avgFinal: { $avg: "$student.final_score" },
        avgMidterm: { $avg: "$student.midterm_score" },
        avgAssignments: { $avg: "$student.avg_assignment_score" },
        highRisk: { $sum: { $cond: [{ $eq: ["$risk_level", "high"] }, 1, 0] } },
        mediumRisk: { $sum: { $cond: [{ $eq: ["$risk_level", "medium"] }, 1, 0] } },
        lowRisk: { $sum: { $cond: [{ $eq: ["$risk_level", "low"] }, 1, 0] } }
      }
    }
  ]);
  res.json(stats);
});


export default router;
