const mongoose = require("mongoose");

const attendanceRecordSchema = new mongoose.Schema(
  {
    sessionId: { type: String, required: true, index: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    universityRollNo: { type: String, required: true },
    classRollNo: { type: String, default: "" },
    studentName: { type: String, default: "" },
    section: { type: String, default: "" },
    deviceId: { type: String, required: true },
    studentLat: { type: Number, required: true },
    studentLng: { type: Number, required: true },
    distanceMeters: { type: Number, required: true },
    status: { type: String, enum: ["present", "flagged", "rejected"], default: "present" },
    reason: { type: String, default: "" },
  },
  { timestamps: true }
);

attendanceRecordSchema.index({ sessionId: 1, student: 1 }, { unique: true });

module.exports = mongoose.model("AttendanceRecord", attendanceRecordSchema);
