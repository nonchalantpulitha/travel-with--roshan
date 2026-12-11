
const mongoose = require("mongoose");

const locationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  day: {
    type: String,
    trim: true,
    maxlength: 50
  },
  description: {
    type: String,
    required: true,
    trim: true,
    maxlength: 1500
  },
  image: {
    type: String,
    default: "/images/sigiriya.jpg",
    maxlength: 500,
    validate: v => /^https:\/\/[^\s]+$/.test(v) || /^\/images\/[a-zA-Z0-9._-]+$/.test(v) || /^\/uploads\/[a-f0-9-]+\.(jpg|png|webp)$/.test(v)
  }
});

const tourSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    required: true,
    maxlength: 1500
  },
  duration: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: [
      "Culture",
      "Wildlife",
      "Hill Country",
      "Coast",
      "Custom"
    ]
  },
  destinations: {
    type: String,
    required: true
  },
  priceUSD: {
    type: Number,
    default: null,
    min: 0
  },
  image: {
    type: String,
    default: "/images/sigiriya.jpg",
    maxlength: 500,
    validate: v => /^https:\/\/[^\s]+$/.test(v) || /^\/images\/[a-zA-Z0-9._-]+$/.test(v) || /^\/uploads\/[a-f0-9-]+\.(jpg|png|webp)$/.test(v)
  },
  locations: {
    type: [locationSchema],
    default: []
  },
  inclusions: {
    type: [String],
    default: []
  },
  exclusions: {
    type: [String],
    default: []
  },
  active: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

module.exports = mongoose.model("Tour", tourSchema);
