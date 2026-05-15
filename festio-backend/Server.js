// === FILE: server.js ===
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
app.use(express.json());
app.use(cors());

const JWT_SECRET = 'festio_super_secret_key_2026';

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/festioDB')
  .then(() => console.log('✅ Connected to MongoDB Compass'))
  .catch(err => console.error('❌ MongoDB Error:', err));

// --- SCHEMAS ---
const StudentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }
}, { timestamps: true });
const Student = mongoose.model('Student', StudentSchema);

const EventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  date: { type: String, required: true },
  location: { type: String, required: true },
  price: { type: Number, required: true }
}, { timestamps: true });
const Event = mongoose.model('Event', EventSchema);

const RegistrationSchema = new mongoose.Schema({
  eventId: String, 
  eventTitle: String, 
  studentName: String, 
  studentId: String, 
  email: String, 
  phone: String, 
  branch: String, 
  year: String
}, { timestamps: true });
const Registration = mongoose.model('Registration', RegistrationSchema);

// --- MIDDLEWARE ---
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Access Denied: No Token' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (err) { 
    res.status(400).json({ message: 'Invalid Token' }); 
  }
};

// ==========================================
// AUTHENTICATION ROUTES
// ==========================================

// 1. ADMIN LOGIN (STATIC - NO SIGNUP)
app.post('/api/auth/admin/login', (req, res) => {
  const { email, password } = req.body;
  // Hardcoded Admin Credentials
  if (email === 'admin@festio.com' && password === 'admin123') {
    const token = jwt.sign({ role: 'admin' }, JWT_SECRET, { expiresIn: '1d' });
    return res.status(200).json({ message: 'Welcome Admin', token });
  }
  return res.status(401).json({ message: 'Invalid Admin Credentials' });
});

// 2. STUDENT SIGNUP
app.post('/api/auth/student/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const existing = await Student.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Email already registered' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newStudent = new Student({ name, email, password: hashedPassword });
    await newStudent.save();

    const token = jwt.sign({ id: newStudent._id, role: 'student' }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token, name: newStudent.name });
  } catch (error) { 
    res.status(500).json({ error: 'Signup failed' }); 
  }
});

// 3. STUDENT LOGIN
app.post('/api/auth/student/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const student = await Student.findOne({ email });
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const isMatch = await bcrypt.compare(password, student.password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid password' });

    const token = jwt.sign({ id: student._id, role: 'student' }, JWT_SECRET, { expiresIn: '7d' });
    res.status(200).json({ token, name: student.name });
  } catch (error) { 
    res.status(500).json({ error: 'Login failed' }); 
  }
});

// ==========================================
// EVENT & REGISTRATION ROUTES
// ==========================================
app.get('/api/events', async (req, res) => {
  try {
    const events = await Event.find().sort({ date: 1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch events' });
  }
});

app.post('/api/events', verifyToken, async (req, res) => {
  try {
    const newEvent = new Event(req.body);
    await newEvent.save();
    res.json(newEvent);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create event' });
  }
});

app.delete('/api/events/:id', verifyToken, async (req, res) => {
  try {
    await Event.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete event' });
  }
});

app.post('/api/register-event', verifyToken, async (req, res) => {
  try {
    const { eventId, email } = req.body;

    // Check if the student is already registered for this specific event
    const existingRegistration = await Registration.findOne({ eventId, email });
    if (existingRegistration) {
      return res.status(400).json({ message: 'You are already registered for this event!' });
    }

    const newReg = new Registration(req.body);
    await newReg.save();
    res.json(newReg);
  } catch (error) {
    res.status(500).json({ error: 'Registration failed' });
  }
});

const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Backend running on http://localhost:${PORT}`));