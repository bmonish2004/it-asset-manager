const express = require('express');
const router = express.Router();
const DropdownOption = require('../models/DropdownOption');
const { protect, requirePermission } = require('../middleware/authMiddleware');

// Get dropdown options (auto-creates defaults on first load)
router.get('/', protect, async (req, res) => {
  try {
    let options = await DropdownOption.findOne();
    if (!options) {
      options = await DropdownOption.create({});
    }
    res.json(options);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update categories or companies list
router.put('/', protect, requirePermission('manage_assets'), async (req, res) => {
  try {
    let options = await DropdownOption.findOne();
    if (!options) {
      options = await DropdownOption.create({});
    }
    if (req.body.categories) options.categories = req.body.categories;
    if (req.body.companies) options.companies = req.body.companies;
    await options.save();
    res.json(options);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;