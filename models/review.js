const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const reviewSchema = new Schema({
  comment: String,
  rating: {
    type: Number,        // ✅ fixed here
    min: 1,
    max: 5,
  },
  createdAt: {
    type: Date,
    default: Date.now    // ✅ pass the function reference (no parentheses)
  }
});

module.exports = mongoose.model("Review", reviewSchema);
