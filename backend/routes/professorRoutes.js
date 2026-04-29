const express = require("express");
const router = express.Router();
const { loginProfessor } = require("../controllers/professorController");

router.post("/login", loginProfessor);

module.exports = router;