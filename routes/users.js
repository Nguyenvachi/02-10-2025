const express = require('express');
const router = express.Router();
const User = require('../schema/user');
const Role = require('../schema/role');

// GET all users (optional ?search= matches username OR fullName)
router.get('/', async (req, res) => {
  const q = req.query.search ? req.query.search.trim() : '';
  const filter = { isDelete: false };
  if (q) {
    filter.$or = [
      { username: { $regex: q, $options: 'i' } },
      { fullName: { $regex: q, $options: 'i' } }
    ];
  }
  const users = await User.find(filter).populate('role').sort('-createdAt');
  res.json(users);
});

// GET by id
router.get('/:id', async (req, res) => {
  const user = await User.findOne({ _id: req.params.id, isDelete: false }).populate('role');
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
});

// GET by username
router.get('/by-username/:username', async (req, res) => {
  const user = await User.findOne({ username: req.params.username, isDelete: false }).populate('role');
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
});

// CREATE
router.post('/', async (req, res) => {
  try {
    const u = new User(req.body);
    const saved = await u.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// UPDATE
router.put('/:id', async (req, res) => {
  try {
    const updated = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: 'User not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// SOFT DELETE
router.delete('/:id', async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, { isDelete: true }, { new: true });
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ message: 'Deleted (soft)', user });
});

// Special endpoint: receive { email, username } -> if match set status=true
router.post('/verify-set-status', async (req, res) => {
  const { email, username } = req.body;
  if (!email || !username) return res.status(400).json({ message: 'email and username required' });
  const user = await User.findOne({ email, username, isDelete: false });
  if (!user) return res.status(404).json({ message: 'User not found or mismatch' });
  user.status = true;
  await user.save();
  res.json({ message: 'Status updated', user });
});

module.exports = router;