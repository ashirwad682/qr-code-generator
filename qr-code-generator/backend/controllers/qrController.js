const QRCode = require("../models/QRCode");
const qr = require("qrcode");

exports.generateQR = async (req, res) => {

  try {

    const { data, type, expiresAt, password, oneTime } = req.body;

    // Generate a short random id for redirect
    function makeId(length = 8) {
      const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
      let id = "";
      for (let i = 0; i < length; i++) {
        id += chars[Math.floor(Math.random() * chars.length)];
      }
      return id;
    }

    const shortId = makeId();
    const qrImage = await qr.toDataURL(`${process.env.BASE_URL || "http://localhost:5004"}/r/${shortId}`);

    const qrRecord = new QRCode({
      user: req.user.id,
      data,
      type,
      qrImage,
      shortId,
      expiresAt: expiresAt ? new Date(expiresAt) : undefined,
      password,
      oneTime: !!oneTime
    });

    await qrRecord.save();

    res.json(qrRecord);

  } catch (error) {

    res.status(500).json({ message: "QR generation failed" });

  }

};


exports.getUserQR = async (req, res) => {

  try {

    const qrCodes = await QRCode.find({ user: req.user.id });

    res.json(qrCodes);

  } catch (error) {

    res.status(500).json({ message: "Error fetching QR codes" });

  }

};