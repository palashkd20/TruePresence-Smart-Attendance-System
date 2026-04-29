const Student = require("../models/Student");

const getStudentsBySections = async (req, res) => {
  try {
    const { sections } = req.body;

    if (!sections || !Array.isArray(sections) || sections.length === 0) {
      return res.status(400).json({ message: "Sections are required" });
    }

    const students = await Student.find({
      section: { $in: sections },
      studentStatus: "Active"
    }).sort({ section: 1, universityRollNo: 1 });

    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getStudentsBySections };