// // seedStudents.js
// import mongoose from "mongoose";
// import dotenv from "dotenv";
// import Student from "./models/Student.js";

// dotenv.config();

// const students = [
//   {
//     full_name: "John Doe",
//     student_code: "S1001",
//     gender: "Male",
//     age: 20,
//     department: "Computer Science",
//     attendance_rate: 85,
//     midterm_score: 72,
//     final_score: 80,
//     avg_assignment_score: 78,
//     quiz_avg: 70,
//     participation: 8,
//     projects_score: 75,
//     weekly_study_hours: 12,
//     extracurricular: "Yes",
//     internet_access: "Yes",
//     parent_edu: "Bachelor",
//     income_level: "Medium",
//     stress_level: 5,
//     sleep_hours: 7,
//   },
//   {
//     full_name: "Jane Smith",
//     student_code: "S1002",
//     gender: "Female",
//     age: 21,
//     department: "Business",
//     attendance_rate: 92,
//     midterm_score: 88,
//     final_score: 90,
//     avg_assignment_score: 85,
//     quiz_avg: 82,
//     participation: 9,
//     projects_score: 87,
//     weekly_study_hours: 15,
//     extracurricular: "No",
//     internet_access: "Yes",
//     parent_edu: "Master",
//     income_level: "High",
//     stress_level: 3,
//     sleep_hours: 8,
//   }
// ];

// mongoose.connect(process.env.MONGO_URI)
//   .then(async () => {
//     await Student.deleteMany(); // clear old data
//     await Student.insertMany(students);
//     console.log("✅ Students seeded successfully!");
//     mongoose.disconnect();
//   })
//   .catch(err => console.error("Mongo error:", err));


// seedStudents.js
import mongoose from "mongoose";
import dotenv from "dotenv";
import Student from "./models/Student.js";

dotenv.config();

const students = [
  {
    full_name: "John Doe",
    student_code: "S1001",
    gender: "Male",
    age: 20,
    department: "Computer Science",
    attendance_rate: 85,
    midterm_score: 72,
    final_score: 80,
    avg_assignment_score: 78,
    quiz_avg: 70,
    participation: 8,
    projects_score: 75,
    weekly_study_hours: 12,
    extracurricular: "Yes",
    internet_access: "Yes",
    parent_edu: "Bachelor",
    income_level: "Medium",
    stress_level: 5,
    sleep_hours: 7,
    absences: 3,   // ✅ added
  },
  {
    full_name: "Jane Smith",
    student_code: "S1002",
    gender: "Female",
    age: 21,
    department: "Business",
    attendance_rate: 92,
    midterm_score: 88,
    final_score: 90,
    avg_assignment_score: 85,
    quiz_avg: 82,
    participation: 9,
    projects_score: 87,
    weekly_study_hours: 15,
    extracurricular: "No",
    internet_access: "Yes",
    parent_edu: "Master",
    income_level: "High",
    stress_level: 3,
    sleep_hours: 8,
    absences: 1,   // ✅ added
  }
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log("🌍 MongoDB connected");

    await Student.deleteMany(); // clear old data
    await Student.insertMany(students);

    console.log("✅ Students seeded successfully!");
  } catch (err) {
    console.error("❌ Mongo error:", err);
  } finally {
    await mongoose.disconnect();
  }
}

seed();

