// server/controllers/financeController.js
const Finance = require('../models/Finance');

const getFinance = async (req, res) => {
  try {
    const records = await Finance.find().sort({ date: -1 });
    res.json(records);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

const createFinance = async (req, res) => {
  try {
    const record = await Finance.create({ ...req.body, addedBy: req.user._id });
    res.status(201).json(record);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

const deleteFinance = async (req, res) => {
  try {
    await Finance.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

module.exports = { getFinance, createFinance, deleteFinance };