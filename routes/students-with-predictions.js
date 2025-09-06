// import express from "express";
// import { protect } from "../middleware/authMiddleware.js";
// import Student from "../models/Student.js";
// import Prediction from "../models/Prediction.js";

// const router = express.Router();

// /**
//  * GET /api/students-with-predictions
//  * Returns all students with their latest prediction included
//  * Protected route – requires valid JWT
//  */
// router.get("/with-predictions", protect, async (req, res) => {
//   try {
//     // Fetch all students
//     const students = await Student.find();

//     // Attach latest prediction to each student
//     const result = await Promise.all(
//       students.map(async (s) => {
//         const latestPred = await Prediction.findOne({ student_id: s._id })
//           .sort({ createdAt: -1 });

//         return { ...s.toObject(), latestPrediction: latestPred };
//       })
//     );

//     res.json(result);
//   } catch (err) {
//     console.error("Error fetching students with predictions:", err);
//     res.status(500).json({ message: "Failed to fetch data" });
//   }
// });

// export default router;

import express from "express";
import Student from "../models/Student.js";
import Prediction from "../models/Prediction.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

/**
 * GET /api/students/with-predictions
 * Returns all students with their latest prediction (if exists)
 */
router.get("/", protect, async (req, res) => {
  try {
    const students = await Student.find();

    const results = await Promise.all(
      students.map(async (s) => {
        const latestPred = await Prediction.findOne({ student_id: s._id })
          .sort({ createdAt: -1 });

        return {
          ...s.toObject(),
          latestPrediction: latestPred || null,
        };
      })
    );

    res.json(results);
  } catch (err) {
  console.error("studentsWithPredictions error:", err);
  res.status(500).json({
    message: "Failed to fetch students with predictions",
    error: err.message,   // include real error details
  });
}

});

export default router;

