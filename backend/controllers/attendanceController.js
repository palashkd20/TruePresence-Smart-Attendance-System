const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const AttendanceSession = require("../models/AttendanceSession");
const AttendanceRecord = require("../models/AttendanceRecord");
const Student = require("../models/Student");
const Professor = require("../models/Professor");

const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";

function makeSessionId() {
  return `TP-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;
}

function haversineMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const toRad = (v) => (Number(v) * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) ** 2;

  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function createAttendanceSession(req, res) {
  try {
    const {
      subject,
      sections,
      classroom,
      timeSlot,
      date,
      day,
      month,
      latitude,
      longitude,
      range,
      timerSeconds,
    } = req.body;

    if (!subject || !Array.isArray(sections) || sections.length === 0 || !classroom || !timeSlot) {
      return res.status(400).json({
        message: "Subject, section, classroom and time slot are required",
      });
    }

    const lat = Number(latitude);
    const lng = Number(longitude);
    const radius = Number(range);
    const seconds = Number(timerSeconds);

    if (!Number.isFinite(lat) || !Number.isFinite(lng) || !Number.isFinite(radius) || radius <= 0) {
      return res.status(400).json({
        message: "Valid latitude, longitude and range are required",
      });
    }

    if (!Number.isFinite(seconds) || seconds <= 0) {
      return res.status(400).json({
        message: "QR timer must be greater than 0 seconds",
      });
    }

    const allowedStudents = await Student.find({
      section: { $in: sections },
      studentStatus: "Active",
    }).select("_id");

    const teacher = await Professor.findById(req.professor.id).select("name");

    const sessionId = makeSessionId();
    const expiryTime = new Date(Date.now() + seconds * 1000);

    const session = await AttendanceSession.create({
      sessionId,
      subject,
      sections,
      classroom,
      timeSlot,
      date: date || new Date().toISOString().slice(0, 10),
      day: day || new Date().toLocaleDateString("en-US", { weekday: "short" }),
      month: month || new Date().toLocaleDateString("en-US", { month: "short" }),
      teacherId: req.professor.id,
      teacherName: teacher?.name || req.professor.username || "Professor",
      latitude: lat,
      longitude: lng,
      range: radius,
      timerSeconds: seconds,
      expiryTime,
      allowedStudents: allowedStudents.map((s) => s._id),
    });

    const frontendBase =
      process.env.FRONTEND_URL?.trim() ||
      req.headers.origin ||
      FRONTEND_URL;

    const scanUrl = `${frontendBase}/mark-attendance?sessionId=${encodeURIComponent(sessionId)}`;

    console.log("QR SCAN URL:", scanUrl);

    res.status(201).json({
      message: "Attendance session created",
      session,
      scanUrl,
    });
  } catch (error) {
    console.error("Create attendance session error:", error);
    res.status(500).json({ message: error.message });
  }
}

async function getSession(req, res) {
  try {
    const session = await AttendanceSession.findOne({
      sessionId: req.params.sessionId,
    }).lean();

    if (!session) {
      return res.status(404).json({
        message: "Attendance session not found",
      });
    }

    const presentCount = await AttendanceRecord.countDocuments({
      sessionId: session.sessionId,
      status: "present",
    });

    const expired =
      new Date() > new Date(session.expiryTime) ||
      session.status !== "active";

    res.json({
      session: {
        sessionId: session.sessionId,
        subject: session.subject,
        sections: session.sections,
        classroom: session.classroom,
        timeSlot: session.timeSlot,
        date: session.date,
        day: session.day,
        month: session.month,
        teacherName: session.teacherName,
        expiryTime: session.expiryTime,
        timerSeconds: session.timerSeconds,
        range: session.range,
        expired,
      },
      counts: {
        present: presentCount,
        allowed: session.allowedStudents.length,
      },
    });
  } catch (error) {
    console.error("Get session error:", error);
    res.status(500).json({ message: error.message });
  }
}

async function studentLoginForAttendance(req, res) {
  try {
    const { universityRollNo, password, deviceId, sessionId } = req.body;

    if (!universityRollNo || !password || !deviceId || !sessionId) {
      return res.status(400).json({
        message: "Roll no, password, device and session are required",
      });
    }

    const session = await AttendanceSession.findOne({ sessionId });

    if (!session) {
      return res.status(404).json({
        message: "Invalid attendance session",
      });
    }

    if (new Date() > session.expiryTime || session.status !== "active") {
      return res.status(410).json({
        message: "QR expired",
      });
    }

    const roll = String(universityRollNo).trim();

    console.log("Student login roll received:", roll);

    const student = await Student.findOne({
      universityRollNo: roll,
    });

    console.log("Student found:", student ? student.name : "NO STUDENT");

    if (!student) {
      return res.status(401).json({
        message: `Student not found for university roll no: ${roll}`,
      });
    }

    const expectedPassword = String(student.universityRollNo).slice(-3).trim();

    if (expectedPassword !== String(password).trim()) {
      return res.status(401).json({
        message: "Wrong password. Password should be last 3 digits of university roll no.",
      });
    }

    if (!session.sections.includes(student.section)) {
      return res.status(403).json({
        message: `You belong to ${student.section}. This QR is only for ${session.sections.join(", ")}.`,
      });
    }

    if (student.deviceId && student.deviceId !== deviceId) {
      return res.status(403).json({
        message: "This student account is already registered on another device",
      });
    }

    if (!student.deviceId) {
      student.deviceId = deviceId;
      student.deviceToken = deviceId;
      await student.save();
    }

    const token = jwt.sign(
      {
        role: "student",
        id: student._id,
        universityRollNo: student.universityRollNo,
        section: student.section,
      },
      process.env.JWT_SECRET,
      { expiresIn: "30d" }
    );

    res.json({
      message: "Student verified",
      token,
      student: {
        _id: student._id,
        name: student.name,
        universityRollNo: student.universityRollNo,
        classRollNo: student.classRollNo,
        section: student.section,
      },
    });
  } catch (error) {
    console.error("Student login error:", error);
    res.status(500).json({ message: error.message });
  }
}

async function getStudentMe(req, res) {
  try {
    const student = await Student.findById(req.studentAuth.id).select(
      "name universityRollNo classRollNo section deviceId"
    );

    if (!student) {
      return res.status(404).json({
        message: "Student not found",
      });
    }

    res.json({ student });
  } catch (error) {
    console.error("Get student me error:", error);
    res.status(500).json({ message: error.message });
  }
}

async function markAttendance(req, res) {
  try {
    const { sessionId, studentLat, studentLng, deviceId } = req.body;

    if (!sessionId || !deviceId || studentLat === undefined || studentLng === undefined) {
      return res.status(400).json({
        message: "Session, location and device are required",
      });
    }

    const session = await AttendanceSession.findOne({ sessionId });

    if (!session) {
      return res.status(404).json({
        message: "Invalid attendance session",
      });
    }

    if (new Date() > session.expiryTime || session.status !== "active") {
      return res.status(410).json({
        message: "QR expired. Attendance rejected.",
      });
    }

    const student = await Student.findById(req.studentAuth.id);

    if (!student) {
      return res.status(404).json({
        message: "Student not found",
      });
    }

    if (!session.sections.includes(student.section)) {
      return res.status(403).json({
        message: `You are not allowed. Your section is ${student.section}.`,
      });
    }

    if (!student.deviceId || student.deviceId !== deviceId) {
      return res.status(403).json({
        message: "Device verification failed",
      });
    }

    const distanceMeters = haversineMeters(
      session.latitude,
      session.longitude,
      Number(studentLat),
      Number(studentLng)
    );

    if (distanceMeters > session.range) {
      return res.status(403).json({
        message: `You are outside the allowed range. Distance: ${Math.round(distanceMeters)}m, allowed: ${session.range}m`,
        distanceMeters,
      });
    }

    const record = await AttendanceRecord.findOneAndUpdate(
      {
        sessionId,
        student: student._id,
      },
      {
        sessionId,
        student: student._id,
        universityRollNo: student.universityRollNo,
        classRollNo: student.classRollNo,
        studentName: student.name,
        section: student.section,
        deviceId,
        studentLat: Number(studentLat),
        studentLng: Number(studentLng),
        distanceMeters,
        status: "present",
        reason: "Verified by session, section, device, GPS and expiry checks",
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      }
    );

    res.json({
      message: "Attendance marked successfully",
      record,
      distanceMeters: Math.round(distanceMeters),
    });
  } catch (error) {
    console.error("Mark attendance error:", error);
    res.status(500).json({ message: error.message });
  }
}

async function getLiveAttendance(req, res) {
  try {
    const records = await AttendanceRecord.find({
      sessionId: req.params.sessionId,
      status: "present",
    })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    const session = await AttendanceSession.findOne({
      sessionId: req.params.sessionId,
    }).lean();

    if (!session) {
      return res.status(404).json({
        message: "Attendance session not found",
      });
    }

    res.json({
      presentCount: records.length,
      allowedCount: session.allowedStudents.length,
      records,
    });
  } catch (error) {
    console.error("Live attendance error:", error);
    res.status(500).json({ message: error.message });
  }
}

module.exports = {
  createAttendanceSession,
  getSession,
  studentLoginForAttendance,
  getStudentMe,
  markAttendance,
  getLiveAttendance,
};