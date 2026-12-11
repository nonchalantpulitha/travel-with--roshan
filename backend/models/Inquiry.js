const mongoose = require("mongoose");

const inquirySchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },

    email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true,
        match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },

    country: {
        type: String,
        required: true,
        trim: true
    },

    phone: String,

    arrivalDate: {
        type: String,
        required: true
    },

    departureDate: {
        type: String,
        required: true
    },

    stayDays: {
        type: Number,
        required: true,
        min: 1,
        max: 90,
        validate: Number.isInteger
    },

    adults: {
        type: Number,
        required: true,
        min: 1,
        validate: Number.isInteger
    },

    children: {
        type: Number,
        default: 0,
        min: 0,
        validate: Number.isInteger
    },

    travellers: {
        type: Number,
        required: true,
        min: 1,
        max: 100
    },

    rooms: {
        type: Number,
        default: 0,
        min: 0,
        max: 100,
        validate: Number.isInteger
    },

    accommodation: {
        type: String,
        enum: [
            "Luxury Hotels",
            "Comfort Hotels",
            "Boutique Hotels",
            "Budget Friendly",
            "Own Accommodation",
            "No Preference"
        ],
        required: true
    },

    interests: [{
        type: String,
        enum: [
            "Culture & Heritage",
            "Wildlife & Safaris",
            "Beaches & Relaxation",
            "Hill Country",
            "Adventure Activities",
            "Ayurveda & Wellness"
        ]
    }],

    tourTitle: {
        type: String,
        required: true
    },

    message: {
        type: String,
        default: "",
        maxlength: 2000
    },

    status: {
        type: String,
        enum: [
            "New",
            "Contacted",
            "Confirmed",
            "Cancelled"
        ],
        default: "New"
    }

}, { timestamps: true });

module.exports = mongoose.model(
    "Inquiry",
    inquirySchema
);