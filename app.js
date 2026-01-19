const express = require("express");
const app = express();
const mongoose = require("mongoose");
const Listing = require("./models/listing");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const Review = require("./models/review");
const session = require("express-session");
const flash = require("connect-flash");
require("dotenv").config();

// ================= DATABASE CONNECTION =================
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log(" Connected to MongoDB"))
  .catch(err => console.log(" DB Error:", err));

// ================= APP CONFIG =================
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.engine("ejs", ejsMate);

app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));

// ================= SESSION CONFIG =================
const sessionOptions = {
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: true,
};

app.use(session(sessionOptions));
app.use(flash());

// ================= FLASH MIDDLEWARE =================
app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  next();
});

// ================= ROUTES =================
app.get("/", (req, res) => {
  res.redirect("/listings");
});

// INDEX
app.get("/listings", async (req, res) => {
  const alllistings = await Listing.find({});
  res.render("listings/index.ejs", { alllistings });
});

// NEW
app.get("/listings/new", (req, res) => {
  res.render("listings/new.ejs");
});

// SHOW
app.get("/listings/:id", async (req, res) => {
  const { id } = req.params;
  const showdata = await Listing.findById(id).populate("reviews");
  res.render("listings/show.ejs", { showdata });
});

// CREATE
app.post("/listings", async (req, res) => {
  const newlisting = new Listing(req.body.listing);
  await newlisting.save();
  req.flash("success", "New listing created");
  res.redirect("/listings");
});

// EDIT
app.get("/listings/:id/edit", async (req, res) => {
  const { id } = req.params;
  const showdata = await Listing.findById(id);
  res.render("listings/edit.ejs", { showdata });
});

// UPDATE
app.put("/listings/:id/edit", async (req, res) => {
  const { id } = req.params;
  await Listing.findByIdAndUpdate(id, { ...req.body.listing });
  req.flash("success", "Listing updated");
  res.redirect(`/listings/${id}`);
});

// DELETE
app.delete("/listings/:id", async (req, res) => {
  const { id } = req.params;
  await Listing.findByIdAndDelete(id);
  req.flash("success", "Listing deleted");
  res.redirect("/listings");
});

// CREATE REVIEW
app.post("/listings/:id/reviews", async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  const newReview = new Review(req.body.review);

  listing.reviews.push(newReview);
  await newReview.save();
  await listing.save();

  req.flash("success", "Review added");
  res.redirect(`/listings/${req.params.id}`);
});

// DELETE REVIEW
app.delete("/listings/:id/reviews/:reviewId", async (req, res) => {
  const { id, reviewId } = req.params;
  await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
  await Review.findByIdAndDelete(reviewId);
  req.flash("success", "Review deleted");
  res.redirect(`/listings/${id}`);
});

// ================= SERVER =================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
