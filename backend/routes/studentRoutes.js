const express = require("express");
const router = express.Router();
const { getStudentsBySections } = require("../controllers/studentController");

router.post("/by-sections", getStudentsBySections);

module.exports = router;