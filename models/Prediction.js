// import mongoose from "mongoose";

// const predictionSchema = new mongoose.Schema(
//   {
//     student_id: { type: mongoose.Schema.Types.ObjectId, ref: "Student" },
//     full_name: { type: String, required: true },
//     student_code: { type: String, required: true },
//     predicted_grade: { type: String, required: true },

//     // Probability of predicted grade
//     probability: { type: Number, required: true },

//     // Full probability distribution (e.g., { A:0.1, B:0.3, C:0.4, D:0.1, F:0.1 })
//     probabilities: { type: Object, default: {} },

//     risk_level: { type: String, enum: ["low", "medium", "high"], default: "low" },

//     shap: { type: Object, default: {} }, // extend later for explainability
//   },
//   { timestamps: true } // adds createdAt and updatedAt automatically
// );

// export default mongoose.model("Prediction", predictionSchema);


import mongoose from "mongoose";

const predictionSchema = new mongoose.Schema(
  {
    student_id: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    full_name: { type: String, required: true },
    student_code: { type: String, required: true,unique: true, },

    predicted_grade: { type: String, required: true },

    // Probability of predicted grade (single number for top class)
    probability: { type: Number, required: true },

    // Full probability distribution from ML model
    probabilities: {
      type: Map, // use Map so you can store dynamic keys like { A:0.2, B:0.5, ... }
      of: Number,
      default: {},
    },

    risk_level: { type: String, enum: ["low", "medium", "high"], default: "low" },

    // SHAP values for explainability (feature contribution per prediction)
    shap: {
      type: Map,
      of: Number,
      default: {},
    },
    
  },
  { timestamps: true } // auto adds createdAt + updatedAt
);

export default mongoose.model("Prediction", predictionSchema);

