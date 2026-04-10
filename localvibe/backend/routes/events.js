const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Event = require('../models/Event');
const { protect } = require('../middleware/auth');

// Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = 'uploads/events';
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, `event-${Date.now()}${path.extname(file.originalname)}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const types = /jpeg|jpg|png|webp/;
    const valid = types.test(path.extname(file.originalname).toLowerCase()) && types.test(file.mimetype);
    valid ? cb(null, true) : cb(new Error('Only image files are allowed'));
  }
});

// @GET /api/events - Get all events with filters
router.get('/', async (req, res) => {
  try {
    const { search, category, date, location, sort, page = 1, limit = 9 } = req.query;
    const query = {};

    if (search) query.title = { $regex: search, $options: 'i' };
    if (category && category !== 'All') query.category = category;
    if (location) query.location = { $regex: location, $options: 'i' };
    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      query.date = { $gte: startDate, $lt: endDate };
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'date-asc') sortOption = { date: 1 };
    if (sort === 'date-desc') sortOption = { date: -1 };
    if (sort === 'popular') sortOption = { rsvpCount: -1 };

    const total = await Event.countDocuments(query);
    const events = await Event.find(query)
      .sort(sortOption)
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .populate('createdBy', 'name');

    res.json({
      success: true,
      events,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @GET /api/events/featured - Get featured events
router.get('/featured', async (req, res) => {
  try {
    const events = await Event.find({ date: { $gte: new Date() } })
      .sort({ rsvpCount: -1, date: 1 })
      .limit(6);
    res.json({ success: true, events });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @GET /api/events/:id - Get single event
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate('createdBy', 'name email');
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    res.json({ success: true, event });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @POST /api/events - Create event
router.post('/', protect, upload.single('image'), async (req, res) => {
  try {
    const { title, category, date, time, location, description, organizerName, contactEmail } = req.body;

    const event = await Event.create({
      title, category, date, time, location, description, organizerName, contactEmail,
      image: req.file ? `/uploads/events/${req.file.filename}` : '',
      createdBy: req.user._id
    });

    res.status(201).json({ success: true, event });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @DELETE /api/events/:id - Delete event
router.delete('/:id', protect, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    if (event.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    await event.deleteOne();
    res.json({ success: true, message: 'Event deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
