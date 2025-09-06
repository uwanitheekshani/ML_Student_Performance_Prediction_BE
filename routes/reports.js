// import express from "express";
// import axios from "axios";
// import { protect } from "../middleware/authMiddleware.js";

// const router = express.Router();

// // Predict grade for one student
// router.post("/predict", protect, async (req, res) => {
//   try {
//     const response = await axios.post("http://127.0.0.1:8000/predict", {
//       data: req.body   // Pass input to Python backend
//     });
//     res.json(response.data);
//   } catch (error) {
//     console.error("Prediction error:", error.message);
//     res.status(500).json({ message: "Error connecting to ML backend" });
//   }
// });

// // Predict for multiple students (batch)
// router.post("/predict-batch", protect, async (req, res) => {
//   try {
//     const response = await axios.post("http://127.0.0.1:8000/predict-batch", req.body);
//     res.json(response.data);
//   } catch (error) {
//     console.error("Batch prediction error:", error.message);
//     res.status(500).json({ message: "Error connecting to ML backend" });
//   }
// });

// export default router;


import express from "express";
import { Parser } from "json2csv";
import Prediction from "../models/Prediction.js";

const router = express.Router();

router.get("/export", async (req, res) => {
  try {
    const preds = await Prediction.find();
    const fields = ["full_name", "student_code", "predicted_grade", "probability", "risk_level", "createdAt"];
    const parser = new Parser({ fields });
    const csv = parser.parse(preds);

    res.header("Content-Type", "text/csv");
    res.attachment("predictions.csv");
    return res.send(csv);
  } catch (err) {
    res.status(500).json({ message: "Export failed" });
  }
});

export default router;
