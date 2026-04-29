const jwt = require("jsonwebtoken");

function requireProfessor(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: "Professor token missing" });
    req.professor = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired professor token" });
  }
}

function requireStudent(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: "Student token missing" });
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== "student") return res.status(401).json({ message: "Invalid student token" });
    req.studentAuth = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired student token" });
  }
}

module.exports = { requireProfessor, requireStudent };
