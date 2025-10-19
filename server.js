require('dotenv').config();
const express = require('express');
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');

const app = express();

const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27018/gym_exercise';

mongoose.connect(mongoUri)
  .then(() => console.log('Connected to MongoDB:', mongoUri))
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1); // or retry logic
  });

// User schema
const userSchema = new mongoose.Schema({
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  name: String,
});
const User = mongoose.model('User', userSchema);

// Profile schema (link to user)
const profileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  weight: Number,
  height: Number,
  age: Number,
  gender: String,
  goal: String,
  experience: String,
  medical: String,
  bmi: Number,
  updatedAt: { type: Date, default: Date.now }
});
profileSchema.pre('save', function(next) {
  if (this.height && this.weight) {
    const m = this.height / 100;
    this.bmi = +(this.weight / (m * m)).toFixed(1);
  }
  next();
});
const Profile = mongoose.model('Profile', profileSchema);

// middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const PUBLIC = path.join(__dirname, 'public');
const BUILD = path.join(__dirname, 'build');

// serve public first, then build
app.use(express.static(PUBLIC));
app.use(express.static(BUILD));

// explicit fallback for login.html to help debug
app.get('/login.html', (req, res) => {
  const p1 = path.join(PUBLIC, 'login.html');
  const p2 = path.join(BUILD, 'login.html');
  if (fs.existsSync(p1)) return res.sendFile(p1);
  if (fs.existsSync(p2)) return res.sendFile(p2);
  return res.status(404).send('login.html not found on server');
});

// backend dashboard route
app.get('/backend.html', (req, res) => {
  const p = path.join(PUBLIC, 'backend.html');
  if (fs.existsSync(p)) return res.sendFile(p);
  return res.status(404).send('backend.html not found on server');
});

// register endpoint (simple)
app.post('/api/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

    const hashed = await bcrypt.hash(password, 10);
    const user = new User({ email, password: hashed, name });
    await user.save();

    return res.status(201).json({ message: 'User registered successfully' });
  } catch (err) {
    console.error(err);
    return res.status(400).json({ error: 'Registration error (maybe user exists)' });
  }
});

// login endpoint
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Missing credentials' });
console.log(email, password, 'login request data');
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: 'Invalid credentials' });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ error: 'Invalid credentials' });
console.log(user, 'login response data');
    // For demo: return user info. In real app, set a session/cookie or JWT.
    return res.json({ message: 'Login successful', user: { id: user._id, email: user.email, name: user.name } });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// replace the simple /login and add form-friendly /register and /profile handlers

// login (HTML form) - validate and redirect to profile page with email query
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.redirect('/login.html?error=missing');

    const user = await User.findOne({ email });
    if (!user) return res.redirect('/login.html?error=invalid');

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.redirect('/login.html?error=invalid');

    // Redirect to profile form and include email so profile can be associated.
    return res.redirect(`/profile.html?email=${encodeURIComponent(email)}`);
  } catch (err) {
    console.error(err);
    return res.redirect('/login.html?error=server');
  }
});

// register (HTML form) - create user and redirect to login
app.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!email || !password) return res.redirect('/register.html?error=missing');

    const hashed = await bcrypt.hash(password, 10);
    const user = new User({ email, password: hashed, name });
    await user.save();

    return res.redirect('/login.html?registered=1');
  } catch (err) {
    console.error(err);
    return res.redirect('/register.html?error=exists');
  }
});

// profile (HTML form) - associate profile with user by email and redirect to dashboard/index
app.post('/profile', async (req, res) => {
  try {
    const { email, weight, height, age, gender, goal, experience, medical } = req.body;
    if (!email) return res.redirect('/profile.html?error=missing_user');

    const user = await User.findOne({ email });
    if (!user) return res.redirect('/profile.html?error=no_user');

    const profile = await Profile.findOneAndUpdate(
      { userId: user._id },
      { weight, height, age, gender, goal, experience, medical, updatedAt: Date.now() },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    return res.redirect('/index.html?profile=done');
  } catch (err) {
    console.error(err);
    return res.redirect('/profile.html?error=server');
  }
});

// Backend API endpoints
app.get('/api/stats', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalProfiles = await Profile.countDocuments();
    // For demo, assume all users are active
    const activeUsers = totalUsers;

    res.json({
      totalUsers,
      activeUsers,
      totalProfiles,
      serverStatus: 'Online'
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/users', async (req, res) => {
  try {
    const users = await User.find({}, 'name email _id').lean();
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.delete('/api/users/:id', async (req, res) => {
  try {
    const userId = req.params.id;
    await User.findByIdAndDelete(userId);
    await Profile.deleteMany({ userId });
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running: http://localhost:${PORT}`));