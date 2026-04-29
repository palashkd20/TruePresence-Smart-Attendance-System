const mongoose = require("mongoose");

const professorSchema = new mongoose.Schema({
  name: String,
  username: String,
  password: String,
  profilePic: String,
  designation: String,
  department: String
});

module.exports = mongoose.model("Professor", professorSchema);