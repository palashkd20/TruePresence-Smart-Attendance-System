const mongoose = require("mongoose");

const attendanceSessionSchema = new mongoose.Schema(
  {
    sessionId: { type: String, required: true, unique: true, index: true },
    subject: { type: String, required: true },
    sections: [{ type: String, required: true }],
    classroom: { type: String, required: true },
    timeSlot: { type: String, required: true },
    date: { type: String, required: true },
    day: { type: String, required: true },
    month: { type: String, required: true },
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: "Professor", required: true },
    teacherName: { type: String, default: "" },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    range: { type: Number, required: true },
    timerSeconds: { type: Number, required: true },
    expiryTime: { type: Date, required: true },
    allowedStudents: [{ type: mongoose.Schema.Types.ObjectId, ref: "Student" }],
    status: { type: String, enum: ["active", "expired", "closed"], default: "active" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("AttendanceSession", attendanceSessionSchema);
