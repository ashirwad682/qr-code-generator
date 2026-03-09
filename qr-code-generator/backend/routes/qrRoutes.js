const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const { generateQR, getUserQR } = require("../controllers/qrController");

router.post("/generate", authMiddleware, generateQR);

router.get("/myqrs", authMiddleware, getUserQR);

module.exports = router;