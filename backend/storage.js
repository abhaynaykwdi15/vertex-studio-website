const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

const VALID_BOOKING_STATUSES = ['new', 'contacted', 'confirmed', 'completed', 'cancelled'];
const DEFAULT_TESTIMONIALS = [
  {
    name: 'Rahul & Priya',
    eventType: 'Wedding',
    rating: 5,
    message: 'Vertex Studio gave our wedding a cinematic touch that felt luxurious and emotional. The team was attentive, professional and artistically tuned to every moment.',
    image: '',
  },
  {
    name: 'Akshay & Sneha',
    eventType: 'Pre-Wedding',
    rating: 5,
    message: 'The pre-wedding shoot was effortless and beautifully styled. The images are timeless, elegant, and the film captured the emotion in every frame.',
    image: '',
  },
  {
    name: 'Neha & Rohan',
    eventType: 'Portraits',
    rating: 5,
    message: 'Amazing experience from planning to delivery. The team made the portrait session feel luxurious and intimate. We loved the images and the quality of service.',
    image: '',
  },
];

const DATA_DIR = path.join(__dirname, 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

function ensureStoreFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const now = Date.now();
    const initialData = {
      bookings: [],
      contacts: [],
      testimonials: DEFAULT_TESTIMONIALS.map((item, idx) => ({
        _id: new mongoose.Types.ObjectId().toString(),
        ...item,
        createdAt: new Date(now - idx * 60000).toISOString(),
      })),
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initialData, null, 2), 'utf8');
  }
}

function readStore() {
  ensureStoreFile();
  const raw = fs.readFileSync(STORE_PATH, 'utf8');
  const parsed = JSON.parse(raw);
  return {
    bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
    contacts: Array.isArray(parsed.contacts) ? parsed.contacts : [],
    testimonials: Array.isArray(parsed.testimonials) ? parsed.testimonials : [],
  };
}

function writeStore(data) {
  ensureStoreFile();
  fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), 'utf8');
}

function sortByCreatedDesc(items) {
  return [...items].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

function createLocalRepository() {
  ensureStoreFile();
  return {
    async createBooking(payload) {
      const store = readStore();
      const doc = {
        _id: new mongoose.Types.ObjectId().toString(),
        name: String(payload.name).trim(),
        phone: String(payload.phone).trim(),
        email: String(payload.email).trim().toLowerCase(),
        eventType: String(payload.eventType).trim(),
        eventDate: new Date(payload.eventDate).toISOString(),
        location: payload.location ? String(payload.location).trim() : '',
        guests: payload.guests !== undefined && payload.guests !== '' ? Number(payload.guests) : undefined,
        budget: payload.budget ? String(payload.budget).trim() : '',
        message: String(payload.message).trim(),
        status: 'new',
        createdAt: new Date().toISOString(),
      };
      store.bookings.push(doc);
      writeStore(store);
      return doc;
    },
    async listBookings() {
      return sortByCreatedDesc(readStore().bookings);
    },
    async getBooking(id) {
      return readStore().bookings.find((item) => item._id === id) || null;
    },
    async updateBooking(id, updates) {
      const store = readStore();
      const idx = store.bookings.findIndex((item) => item._id === id);
      if (idx === -1) return null;
      store.bookings[idx] = { ...store.bookings[idx], ...updates };
      writeStore(store);
      return store.bookings[idx];
    },
    async deleteBooking(id) {
      const store = readStore();
      const idx = store.bookings.findIndex((item) => item._id === id);
      if (idx === -1) return null;
      const [removed] = store.bookings.splice(idx, 1);
      writeStore(store);
      return removed;
    },
    async createContact(payload) {
      const store = readStore();
      const doc = {
        _id: new mongoose.Types.ObjectId().toString(),
        name: String(payload.name).trim(),
        email: String(payload.email).trim().toLowerCase(),
        phone: String(payload.phone).trim(),
        subject: String(payload.subject).trim(),
        message: String(payload.message).trim(),
        createdAt: new Date().toISOString(),
      };
      store.contacts.push(doc);
      writeStore(store);
      return doc;
    },
    async listContacts() {
      return sortByCreatedDesc(readStore().contacts);
    },
    async deleteContact(id) {
      const store = readStore();
      const idx = store.contacts.findIndex((item) => item._id === id);
      if (idx === -1) return null;
      const [removed] = store.contacts.splice(idx, 1);
      writeStore(store);
      return removed;
    },
    async listTestimonials() {
      return sortByCreatedDesc(readStore().testimonials);
    },
    async createTestimonial(payload) {
      const store = readStore();
      const doc = {
        _id: new mongoose.Types.ObjectId().toString(),
        name: String(payload.name).trim(),
        eventType: String(payload.eventType).trim(),
        rating: payload.rating ? Number(payload.rating) : 5,
        message: String(payload.message).trim(),
        image: payload.image ? String(payload.image).trim() : '',
        createdAt: new Date().toISOString(),
      };
      store.testimonials.push(doc);
      writeStore(store);
      return doc;
    },
    async deleteTestimonial(id) {
      const store = readStore();
      const idx = store.testimonials.findIndex((item) => item._id === id);
      if (idx === -1) return null;
      const [removed] = store.testimonials.splice(idx, 1);
      writeStore(store);
      return removed;
    },
  };
}

module.exports = {
  VALID_BOOKING_STATUSES,
  DEFAULT_TESTIMONIALS,
  createLocalRepository,
};
