const express = require('express');
const router = express.Router();
const Role = require('../schema/role');

// GET all roles (optional ?search=)
router.get('/', async (req, res) => {
  const q = req.query.search ? req.query.search.trim() : '';
  const filter = { isDelete: false };
  if (q) filter.name = { $regex: q, $options: 'i' };
  const roles = await Role.find(filter).sort('-createdAt');
  res.json(roles);
});

// GET by id
router.get('/:id', async (req, res) => {
  const role = await Role.findOne({ _id: req.params.id, isDelete: false });
  if (!role) return res.status(404).json({ message: 'Role not found' });
  res.json(role);
});

// GET by name
router.get('/by-name/:name', async (req, res) => {
  const role = await Role.findOne({ name: req.params.name, isDelete: false });
  if (!role) return res.status(404).json({ message: 'Role not found' });
  res.json(role);
});

// CREATE
router.post('/', async (req, res) => {
  try {
    const r = new Role(req.body);
    const saved = await r.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// UPDATE
router.put('/:id', async (req, res) => {
  try {
    const updated = await Role.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: 'Role not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// SOFT DELETE
router.delete('/:id', async (req, res) => {
  const role = await Role.findByIdAndUpdate(req.params.id, { isDelete: true }, { new: true });
  if (!role) return res.status(404).json({ message: 'Role not found' });
  res.json({ message: 'Deleted (soft)', role });
});

module.exports = router;