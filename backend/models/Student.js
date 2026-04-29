const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    name: { type: String, default: "" },
    section: { type: String, default: "" },
    fatherName: { type: String, default: "" },
    universityRollNo: { type: String, required: true, unique: true },
    branch: { type: String, default: "" },
    group: { type: String, default: "" },
    classRollNo: { type: String, default: "" },
    yearSem: { type: Number, default: 0 },
    registrationStatus: { type: String, default: "" },
    studentStatus: { type: String, default: "Active" },
    email: { type: String, default: "" },
    className: { type: String, default: "" },

    // QR attendance authentication fields.
    // For old student data, studentId can be classRollNo and password can be DOB or any demo password.
    studentId: { type: String, default: "" },
    password: { type: String, default: "" },
    dob: { type: String, default: "" },
    dateOfBirth: { type: String, default: "" },

    // deviceId is bound on first successful student login.
    deviceId: { type: String, default: "" },
    deviceToken: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Student", studentSchema);
