import express from "express";
import Prediction from "../models/Prediction.js";

const router = express.Router();

// Get all high-risk students
router.get("/high-risk", async (req, res) => {
  try {
    const highRisk = await Prediction.find({ risk_level: "high" }).populate("student_id");
    res.json(highRisk);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch alerts" });
  }
});

export default router;
