const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const qrRoutes = require("./routes/qrRoutes");

const app = express();






connectDB();

app.use(cors());
app.use(express.json());

// Serve frontend static files
const path = require("path");
app.use(express.static(path.join(__dirname, "../frontend")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/dashboard.html"));
});

app.use("/api/auth", authRoutes);
app.use("/api/qr", qrRoutes);

app.get("/r/:id", async (req, res) => {
  const QRCode = require("./models/QRCode");
  const shortId = req.params.id;
  const password = req.query.password;
  try {
    const qr = await QRCode.findOne({ shortId });
    if (!qr) {
      return res.status(404).send("QR not found");
    }
    // Expiry check
    if (qr.expiresAt && qr.expiresAt < new Date()) {
      return res.status(410).send("QR expired");
    }
    // One-time check
    if (qr.oneTime && qr.used) {
      return res.status(410).send("QR already used");
    }
    // Password check
    if (qr.password) {
      if (!password || password !== qr.password) {
        return res.status(401).send("Password required or incorrect");
      }
    }
    // Increment scan counter
    qr.scanCount = (qr.scanCount || 0) + 1;
    // Mark as used if one-time
    if (qr.oneTime) {
      qr.used = true;
    }
    await qr.save();
    // Redirect
    if (qr.type === "url") {
      return res.redirect(qr.data);
    } else {
      return res.send(qr.data);
    }
  } catch (err) {
    return res.status(500).send("Server error");
  }
});

const PORT = process.env.PORT || 5004;

app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});