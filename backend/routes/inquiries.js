const express = require('express');
const { rateLimit } = require('express-rate-limit');
const mongoose = require('mongoose');
const Inquiry = require('../models/Inquiry');
const Tour = require('../models/Tour');
const requireAdmin = require('../middleware/auth');

const router = express.Router();
const inquiryLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 8, standardHeaders: 'draft-7', legacyHeaders: false, message: { message: 'Please try again later.' } });

router.post("/", inquiryLimit, async (req, res) => {

    const {
        name,
        email,
        country,
        phone,
        arrivalDate,
        departureDate,
        adults,
        children = 0,
        rooms = 0,
        accommodation,
        interests = [],
        tourId,
        message
    } = req.body || {};

    const isValidDate = (value) => {
        if (
            typeof value !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(value)
        ) return false;

        const date = new Date(value);

        return !Number.isNaN(date.getTime()) &&
            date.toISOString().slice(0, 10) === value;
    };

    if (
        !isValidDate(arrivalDate) ||
        !isValidDate(departureDate)
    ) {
        return res.status(400).json({
            message: "Please enter valid travel dates."
        });
    }

    const arrival = new Date(arrivalDate);
    const departure = new Date(departureDate);

    const stayDays = Math.round(
        (departure - arrival) / (1000 * 60 * 60 * 24)
    ) + 1;

    if (stayDays < 1 || stayDays > 90) {
        return res.status(400).json({
            message: "Trip duration must be between 1 and 90 days."
        });
    }

    if (
        !Number.isInteger(adults) ||
        adults < 1 ||
        !Number.isInteger(children) ||
        children < 0 ||
        adults + children > 100
    ) {
        return res.status(400).json({
            message: "Invalid number of travellers."
        });
    }

    if (
        !Number.isInteger(rooms) ||
        rooms < 0 ||
        rooms > 100 ||
        (accommodation !== "Own Accommodation" && rooms < 1)
    ) {
        return res.status(400).json({
            message: "Please enter a valid number of rooms."
        });
    }

    const travellers = adults + children;

    let tourTitle = "Customized Sri Lanka Tour";

    if (tourId !== "custom") {

        if (!mongoose.isValidObjectId(tourId)) {
            return res.status(400).json({
                message: "Select a valid tour."
            });
        }

        const tour = await Tour.findOne({
            _id: tourId,
            active: true
        });

        if (!tour) {
            return res.status(400).json({
                message: "Tour is not available."
            });
        }

        tourTitle = tour.title;
    }

    const inquiry = await Inquiry.create({
        name,
        email,
        country,
        phone,
        arrivalDate,
        departureDate,
        stayDays,
        adults,
        children,
        travellers,
        rooms,
        accommodation,
        interests,
        tourTitle,
        message
    });

    res.status(201).json({
        message: "Your personalized tour request has been received!",
        reference: inquiry.id
    });
});

// Customer contact information is never returned by a public endpoint.
router.get('/', requireAdmin, async (req, res) => {
  res.json(await Inquiry.find().sort({ createdAt: -1 }));
});

router.patch('/:id/status', requireAdmin, async (req, res) => {
  const status = req.body?.status;
  if (!['New', 'Contacted', 'Confirmed', 'Cancelled'].includes(status)) return res.status(400).json({ message: 'Invalid status.' });
  const inquiry = await Inquiry.findByIdAndUpdate(req.params.id, { status }, { new: true, runValidators: true });
  if (!inquiry) return res.status(404).json({ message: 'Inquiry not found.' });
  res.json(inquiry);
});

module.exports = router;
