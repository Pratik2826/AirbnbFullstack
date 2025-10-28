const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Review = require('./review');

const listingschema = new Schema({
  title: {
    type: String,
    required: true,
  },
  description: String,
  image: {
    type: {
      filename: {
        type: String,
        default: "defaultImage", // Default image filename
      },
      url: {
        type: String,
        default:
          "https://images.unsplash.com/photo-1506748686214-e9df14d4d9d0?auto=format&fit=crop&w=800&q=60", // ✅ Direct image URL
        set: (v) =>
          v === ""
            ? "https://images.unsplash.com/photo-1506748686214-e9df14d4d9d0?auto=format&fit=crop&w=800&q=60"
            : v,
      },
    },
    required: true,
  },
  price: Number,
  location: String,
  country: String,

 // In your Listing schema (models/listing.js)
reviews: [
    {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Review"
    }
]

});

listingschema.post("findOneAndDelete", async (listing) => {
    if (listing) {
        await Review.deleteMany({
            _id: {
                $in: listing.reviews
            }
        });
    }
});


// Create Mongoose model
const Listing = mongoose.model("Listing", listingschema);

module.exports = Listing;
