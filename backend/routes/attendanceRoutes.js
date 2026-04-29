
const express = require("express");
const router = express.Router();

const {
  protectProfessor,
  protectStudent,
} = require("../middleware/authMiddleware");

const {
  createAttendanceSession,
  getSession,
  studentLoginForAttendance,
  markAttendance,
  getLiveAttendance,
} = require("../controllers/attendanceController");

// Faculty creates QR session
router.post("/sessions", protectProfessor, createAttendanceSession);

// Student / frontend gets session info after QR scan
router.get("/sessions/:sessionId", getSession);

// Student login from QR scan page
router.post("/student-login", studentLoginForAttendance);

// Student marks attendance
router.post("/mark", protectStudent, markAttendance);

// Faculty live attendance count
router.get("/live/:sessionId", protectProfessor, getLiveAttendance);

module.exports = router;