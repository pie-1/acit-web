const Event = require('../models/Event');

const getEvents = async (req, res) => {
  try {
    const { status, type, search } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (type) filter.type = type;
    if (search) filter.title = { $regex: search, $options: 'i' };
    const events = await Event.find(filter).sort({ date: -1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    res.json(event);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createEvent = async (req, res) => {
  try {
    const { title, description, date, time, location, type, status, registrationLink } = req.body;

    if (!title || !description || !date || !time || !location) {
      return res.status(400).json({
        message: 'Missing required fields',
        missing: {
          title: !title,
          description: !description,
          date: !date,
          time: !time,
          location: !location,
        },
      });
    }

    const event = await Event.create({
      title, description, date, time, location,
      type: type || 'Workshop',
      status: status || 'upcoming',
      registrationLink: registrationLink || '',
    });

    res.status(201).json(event);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    const allowed = ['title', 'description', 'date', 'time', 'location', 'type', 'status', 'registrationLink'];
    allowed.forEach((key) => {
      if (req.body[key] !== undefined) event[key] = req.body[key];
    });

    const updated = await event.save();
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    res.json({ message: 'Event removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getEvents, getEventById, createEvent, updateEvent, deleteEvent };