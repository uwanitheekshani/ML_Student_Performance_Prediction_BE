


// import express from "express";
// import cors from "cors";
// import dotenv from "dotenv";
// import connectDB from "./config/db.js";
// import authRoutes from "./routes/auth.js";
// import studentRoutes from "./routes/students.js";
// import predictionsRouter from "./routes/predictions.js";
// import reportsRouter from "./routes/reports.js";
// import dashboardRouter from "./routes/dashboard.js";
// import alertsRouter from "./routes/alerts.js";
// import studentsWithPredictionsRouter from "./routes/students-with-predictions.js";
// import explainRouter from "./routes/explain.js";

// dotenv.config();
// const app = express();

// // Middleware
// app.use(cors({
//   origin: process.env.FRONTEND_URL || "http://localhost:3000"
// }));
// app.use(express.json());

// // DB connection
// connectDB();

// // Routes
// app.use("/api/auth", authRoutes);
// app.use("/api/students", studentRoutes);
// app.use("/api/predictions", predictionsRouter);
// app.use("/api/reports", reportsRouter);
// app.use("/api/dashboard", dashboardRouter);
// app.use("/api/alerts", alertsRouter);
// // app.use("/api/students", studentsWithPredictionsRouter);
// app.use("/api/students-with-predictions", studentsWithPredictionsRouter);
// app.use("/api/explain", explainRouter);

// // Error handler (catch all)
// app.use((err, req, res, next) => {
//   console.error("Server Error:", err.stack);
//   res.status(500).json({ message: "Internal Server Error" });
// });

// // Run server
// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));





import express from "express";
import cors from "cors";
import http from "http";
import { Server as SocketIOServer } from "socket.io";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoutes from "./routes/auth.js";
import studentRoutes from "./routes/students.js";
import predictionsRouter from "./routes/predictions.js";
import reportsRouter from "./routes/reports.js";
import dashboardRouter from "./routes/dashboard.js";
import alertsRouter from "./routes/alerts.js";
import studentsWithPredictionsRouter from "./routes/students-with-predictions.js";
import explainRouter from "./routes/explain.js";

dotenv.config();
const app = express();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173"
}));
app.use(express.json());

// DB connection
connectDB();

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/predictions", predictionsRouter);
app.use("/api/reports", reportsRouter);
app.use("/api/dashboard", dashboardRouter);
app.use("/api/alerts", alertsRouter);
// app.use("/api/students", studentsWithPredictionsRouter);
app.use("/api/students-with-predictions", studentsWithPredictionsRouter);
app.use("/api/explain", explainRouter);


// Wrap app in HTTP server for Socket.IO
const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Make io available in routes
app.locals.io = io;

// Socket.IO connection
io.on("connection", (socket) => {
  console.log("A user connected:", socket.id);
  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});


// Error handler (catch all)
app.use((err, req, res, next) => {
  console.error("Server Error:", err.stack);
  res.status(500).json({ message: "Internal Server Error" });
});

// Run server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
