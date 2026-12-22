const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');
const {
  VALID_BOOKING_STATUSES,
  DEFAULT_TESTIMONIALS,
  createLocalRepository,
} = require('./storage');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/vertex_studios';
let dbConnected = false;

const allowedOrigins = new Set(
  [
    process.env.CLIENT_URL,
    process.env.RAILWAY_PUBLIC_DOMAIN ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}` : null,
    `http://localhost:${PORT}`,
    `http://127.0.0.1:${PORT}`,
  ].filter(Boolean)
);

app.set('trust proxy', 1);
app.use(express.json({ limit: '15kb' }));
app.use(
  cors((req, callback) => {
    const origin = req.header('Origin');
    if (!origin || allowedOrigins.has(origin)) {
      return callback(null, { origin: true });
    }
    try {
      const originHost = new URL(origin).host;
      if (originHost && originHost === req.header('Host')) {
        return callback(null, { origin: true });
      }
    } catch (_) {
      // Ignore invalid origin URLs
    }
    return callback(new Error('Not allowed by CORS'));
  })
);
app.use(express.static(path.join(__dirname, '..', 'frontend')));

const bookingSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true },
  eventType: { type: String, required: true, trim: true },
  eventDate: { type: Date, required: true },
  location: { type: String, trim: true },
  guests: { type: Number, min: 0 },
  budget: { type: String, trim: true },
  message: { type: String, required: true, trim: true },
  status: { type: String, enum: VALID_BOOKING_STATUSES, default: 'new' },
  createdAt: { type: Date, default: Date.now },
});
const contactSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true },
  phone: { type: String, required: true, trim: true },
  subject: { type: String, required: true, trim: true },
  message: { type: String, required: true, trim: true },
  createdAt: { type: Date, default: Date.now },
});
const testimonialSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  eventType: { type: String, required: true, trim: true },
  rating: { type: Number, min: 1, max: 5, default: 5 },
  message: { type: String, required: true, trim: true },
  image: { type: String, trim: true },
  createdAt: { type: Date, default: Date.now },
});

const Booking = mongoose.model('Booking', bookingSchema);
const Contact = mongoose.model('Contact', contactSchema);
const Testimonial = mongoose.model('Testimonial', testimonialSchema);
const localRepo = createLocalRepository();

async function seedMongoTestimonialsIfEmpty() {
  const count = await Testimonial.countDocuments();
  if (count === 0) {
    await Testimonial.insertMany(DEFAULT_TESTIMONIALS);
  }
}

let mongoRetryTimer = null;

async function connectMongo() {
  try {
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 3000 });
    dbConnected = true;
    if (mongoRetryTimer) {
      clearTimeout(mongoRetryTimer);
      mongoRetryTimer = null;
    }
    console.log('MongoDB connected.');
    await seedMongoTestimonialsIfEmpty();
  } catch (error) {
    dbConnected = false;
    console.warn('MongoDB unavailable, using local JSON storage fallback:', error.message);
    if (process.env.MONGODB_URI && !mongoRetryTimer) {
      mongoRetryTimer = setTimeout(() => {
        mongoRetryTimer = null;
        if (!dbConnected) connectMongo();
      }, 10000);
    }
  }
}

mongoose.connection.on('disconnected', () => {
  dbConnected = false;
});
mongoose.connection.on('connected', () => {
  dbConnected = true;
});

connectMongo();

function getRepo() {
  if (!dbConnected) return localRepo;
  return {
    async createBooking(payload) {
      const booking = new Booking(payload);
      return booking.save();
    },
    async listBookings() {
      return Booking.find().sort({ createdAt: -1 });
    },
    async getBooking(id) {
      return Booking.findById(id);
    },
    async updateBooking(id, updates) {
      return Booking.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
    },
    async deleteBooking(id) {
      return Booking.findByIdAndDelete(id);
    },
    async createContact(payload) {
      const contact = new Contact(payload);
      return contact.save();
    },
    async listContacts() {
      return Contact.find().sort({ createdAt: -1 });
    },
    async deleteContact(id) {
      return Contact.findByIdAndDelete(id);
    },
    async listTestimonials() {
      return Testimonial.find().sort({ createdAt: -1 });
    },
    async createTestimonial(payload) {
      const testimonial = new Testimonial(payload);
      return testimonial.save();
    },
    async deleteTestimonial(id) {
      return Testimonial.findByIdAndDelete(id);
    },
  };
}

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function authenticateAdmin(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  const token = authHeader.split(' ')[1];
  const adminToken = process.env.ADMIN_TOKEN || 'dev-demo-token';
  if (token !== adminToken) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  return next();
}

function pickAllowedBookingUpdates(body) {
  const allowed = ['name', 'phone', 'email', 'eventType', 'eventDate', 'location', 'guests', 'budget', 'message', 'status'];
  const updates = {};
  for (const key of allowed) {
    if (body[key] !== undefined) {
      updates[key] = body[key];
    }
  }
  return updates;
}

app.get('/api/health', (req, res) => {
  res.json({ ok: true, storage: dbConnected ? 'mongodb' : 'local-json' });
});

app.post('/api/bookings', async (req, res) => {
  try {
    const { name, phone, email, eventType, eventDate, location, guests, budget, message } = req.body;
    if (!name || !phone || !email || !eventType || !eventDate || !message) {
      return res.status(400).json({ message: 'Missing required booking fields.' });
    }
    const dateValue = new Date(eventDate);
    if (Number.isNaN(dateValue.getTime()) || dateValue < new Date(new Date().toISOString().split('T')[0])) {
      return res.status(400).json({ message: 'Invalid or past event date.' });
    }
    const parsedGuests = guests !== undefined && guests !== '' ? Number(guests) : undefined;
    if (parsedGuests !== undefined && (Number.isNaN(parsedGuests) || parsedGuests < 0)) {
      return res.status(400).json({ message: 'Invalid guest count.' });
    }
    await getRepo().createBooking({
      name,
      phone,
      email,
      eventType,
      eventDate: dateValue,
      location,
      guests: parsedGuests,
      budget,
      message,
    });
    return res.status(201).json({ message: 'Booking enquiry submitted successfully.' });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to submit booking enquiry.' });
  }
});

app.get('/api/bookings', authenticateAdmin, async (req, res) => {
  try {
    const bookings = await getRepo().listBookings();
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Unable to fetch bookings.' });
  }
});

app.get('/api/bookings/:id', authenticateAdmin, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid booking ID.' });
    const booking = await getRepo().getBooking(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });
    return res.json(booking);
  } catch (error) {
    return res.status(500).json({ message: 'Unable to fetch booking.' });
  }
});

app.patch('/api/bookings/:id', authenticateAdmin, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid booking ID.' });
    const updates = pickAllowedBookingUpdates(req.body || {});
    if (updates.status !== undefined && !VALID_BOOKING_STATUSES.includes(updates.status)) {
      return res.status(400).json({
        message: `Invalid status. Must be one of: ${VALID_BOOKING_STATUSES.join(', ')}.`,
      });
    }
    const booking = await getRepo().updateBooking(req.params.id, updates);
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });
    return res.json({ message: 'Booking updated successfully.', booking });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to update booking.' });
  }
});

app.delete('/api/bookings/:id', authenticateAdmin, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid booking ID.' });
    const booking = await getRepo().deleteBooking(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });
    return res.json({ message: 'Booking deleted successfully.' });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to delete booking.' });
  }
});

app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;
    if (!name || !email || !phone || !subject || !message) {
      return res.status(400).json({ message: 'Missing required contact fields.' });
    }
    await getRepo().createContact({ name, email, phone, subject, message });
    return res.status(201).json({ message: 'Contact message submitted successfully.' });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to submit contact message.' });
  }
});

app.get('/api/contact', authenticateAdmin, async (req, res) => {
  try {
    const messages = await getRepo().listContacts();
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: 'Unable to fetch contact messages.' });
  }
});

app.delete('/api/contact/:id', authenticateAdmin, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid contact ID.' });
    const message = await getRepo().deleteContact(req.params.id);
    if (!message) return res.status(404).json({ message: 'Contact message not found.' });
    return res.json({ message: 'Contact message deleted successfully.' });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to delete contact message.' });
  }
});

app.get('/api/testimonials', async (req, res) => {
  try {
    const testimonials = await getRepo().listTestimonials();
    res.json(testimonials);
  } catch (error) {
    res.status(500).json({ message: 'Unable to fetch testimonials.' });
  }
});

app.post('/api/testimonials', authenticateAdmin, async (req, res) => {
  try {
    const { name, eventType, rating, message, image } = req.body;
    if (!name || !eventType || !message) {
      return res.status(400).json({ message: 'Missing required testimonial fields.' });
    }
    const parsedRating = rating !== undefined && rating !== '' ? Number(rating) : 5;
    if (Number.isNaN(parsedRating) || parsedRating < 1 || parsedRating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5.' });
    }
    const testimonial = await getRepo().createTestimonial({
      name,
      eventType,
      rating: parsedRating,
      message,
      image,
    });
    return res.status(201).json({ message: 'Testimonial added successfully.', testimonial });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to add testimonial.' });
  }
});

app.delete('/api/testimonials/:id', authenticateAdmin, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid testimonial ID.' });
    const testimonial = await getRepo().deleteTestimonial(req.params.id);
    if (!testimonial) return res.status(404).json({ message: 'Testimonial not found.' });
    return res.json({ message: 'Testimonial deleted successfully.' });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to delete testimonial.' });
  }
});

app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ message: 'Missing credentials.' });
  const expectedUser = process.env.ADMIN_USERNAME || 'admin';
  const expectedPass = process.env.ADMIN_PASSWORD || 'changeMe123';
  if (username !== expectedUser || password !== expectedPass) {
    return res.status(401).json({ message: 'Invalid credentials.' });
  }
  const token = process.env.ADMIN_TOKEN || 'dev-demo-token';
  return res.json({ token });
});

app.all('/api/*', (req, res) => {
  res.status(404).json({ message: 'API route not found.' });
});

app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, '..', 'frontend', '404.html'));
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Internal server error.' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});
