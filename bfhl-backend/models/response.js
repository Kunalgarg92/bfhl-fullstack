const mongoose = require("mongoose");

const responseSchema = new mongoose.Schema({
  input: [String],
  odd_numbers: [String],
  even_numbers: [String],
  alphabets: [String],
  special_characters: [String],
  sum: String,
  concat_string: String,
  user_id: String,
  full_name: String,
  dob: String,
  email: String,
  roll_number: String,
  is_success: Boolean,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Response", responseSchema);
