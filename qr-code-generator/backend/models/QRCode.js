const mongoose = require("mongoose");

const qrSchema = new mongoose.Schema({

  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },

  data: {
    type: String,
    required: true
  },

  type: {
    type: String,
    required: true
  },

  qrImage: {
    type: String
  },

  shortId: {
    type: String,
    unique: true
  },

  scanCount: {
    type: Number,
    default: 0
  },

  expiresAt: {
    type: Date
  },

  password: {
    type: String
  },

  oneTime: {
    type: Boolean,
    default: false
  },

  used: {
    type: Boolean,
    default: false
  },

  createdAt: {
    type: Date,
    default: Date.now
  }

});

module.exports = mongoose.model("QRCode", qrSchema);