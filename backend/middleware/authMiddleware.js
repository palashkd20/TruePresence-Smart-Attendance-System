const jwt = require("jsonwebtoken");
const Professor = require("../models/Professor");
const Student = require("../models/Student");

const protectProfessor = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "No professor token provided" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const professor = await Professor.findById(decoded.id).select("-password");

    if (!professor) {
      return res.status(401).json({ message: "Professor not found" });
    }

    req.professor = professor;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid professor token" });
  }
};

const protectStudent = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "No student token provided" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const student = await Student.findById(decoded.id).select("-password");

    if (!student) {
      return res.status(401).json({ message: "Student not found" });
    }

    req.student = student;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid student token" });
  }
};

module.exports = {
  protectProfessor,
  protectStudent,
};