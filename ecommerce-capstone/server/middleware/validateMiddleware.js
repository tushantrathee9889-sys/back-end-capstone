const mongoose = require('mongoose');

const isValidEmail = (email) => /^\S+@\S+\.\S+$/.test(String(email || '').trim());

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(String(id || ''));

const isNonNegativeNumber = (val) => {
  const num = Number(val);
  return Number.isFinite(num) && num >= 0;
};

const slugify = (text) =>
  String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

module.exports = { isValidEmail, isValidObjectId, isNonNegativeNumber, slugify };
