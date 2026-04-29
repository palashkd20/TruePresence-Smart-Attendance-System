const Professor = require("../models/Professor");
const jwt = require("jsonwebtoken");

const loginProfessor = async (req, res) => {
  const { username, password } = req.body;

  try {
    const professor = await Professor.findOne({ username });

    if (!professor) {
      return res.status(401).json({ message: "User not found" });
    }

    if (professor.password !== password) {
      return res.status(401).json({ message: "Wrong password" });
    }

    // Create JWT token (expires in 8 hours)
    const token = jwt.sign(
      { id: professor._id, username: professor.username },
      process.env.JWT_SECRET,
      { expiresIn: "8h" }
    );

    res.json({
      message: "Login successful",
      token,
      professor: {
        _id: professor._id,
        name: professor.name,
        username: professor.username,
        designation: professor.designation,
        department: professor.department,
        profilePic: professor.profilePic,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { loginProfessor };