// models/Student.js
import mongoose from "mongoose";

const studentSchema = new mongoose.Schema({
  full_name: String,
  student_code: String,
  gender: String,
  age: Number,
  department: String,
  attendance_rate: Number,
  midterm_score: Number,
  final_score: Number,
  avg_assignment_score: Number,
  quiz_avg: Number,
  participation: Number,
  projects_score: Number,
  weekly_study_hours: Number,
  extracurricular: String,
  internet_access: String,
  parent_edu: String,
  income_level: String,
  stress_level: Number,
  sleep_hours: Number,
  absences: Number

}, { timestamps: true });

export default mongoose.model("Student", studentSchema);
