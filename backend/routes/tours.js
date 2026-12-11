const express = require('express');
const Tour = require('../models/Tour');
const requireAdmin = require('../middleware/auth');

const router = express.Router();


function tourFields(body = {}) {
  const {
    title,
    description,
    duration,
    category,
    destinations,
    priceUSD,
    image,
    active,
    locations,
    inclusions,
    exclusions
  } = body;

  return {
    title,
    description,
    duration,
    category,
    destinations,
    priceUSD:
      priceUSD === "" || priceUSD == null
        ? null
        : Number(priceUSD),
    image: image || "/images/sigiriya.jpg",
    active: active !== false,

    locations: Array.isArray(locations)
      ? locations.map((location) => ({
          name: location.name,
          day: location.day,
          description: location.description,
          image: location.image || "/images/sigiriya.jpg"
        }))
      : [],

    inclusions: Array.isArray(inclusions)
      ? inclusions.filter(v => typeof v === "string").map(v => v.trim()).filter(Boolean)
      : [],

    exclusions: Array.isArray(exclusions)
      ? exclusions.filter(v => typeof v === "string").map(v => v.trim()).filter(Boolean)
      : []
  };
}


// Public API: only visible tours are returned.
router.get('/', async (req, res) => {
  res.json(await Tour.find({ active: true }).sort({ createdAt: -1 }));
});

// Admin-only API: full CRUD.
router.get('/all', requireAdmin, async (req, res) => {
  res.json(await Tour.find().sort({ createdAt: -1 }));
});

router.post('/', requireAdmin, async (req, res) => {
  res.status(201).json(await Tour.create(tourFields(req.body)));
});

router.put('/:id', requireAdmin, async (req, res) => {
  const tour = await Tour.findByIdAndUpdate(req.params.id, tourFields(req.body), { new: true, runValidators: true });
  if (!tour) return res.status(404).json({ message: 'Tour not found.' });
  res.json(tour);
});

router.delete('/:id', requireAdmin, async (req, res) => {
  const tour = await Tour.findByIdAndDelete(req.params.id);
  if (!tour) return res.status(404).json({ message: 'Tour not found.' });
  res.json({ message: 'Tour deleted.' });
});

module.exports = router;
