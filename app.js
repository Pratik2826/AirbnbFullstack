const express = require("express");
const app = express();
const mongoose = require("mongoose");
const Listing = require("./models/listing");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const Review = require("./models/review.js");


main().then(() => {
    console.log("Successfully connected to DB");
}).catch(err => console.log(err));

async function main() {
    await mongoose.connect('mongodb://127.0.0.1:27017/wonderlust');

}

app.set("view engine", "ejs");
app.set("views", path.join(__dirname,"views"));
app.use(express.urlencoded({extended:true}));
app.use(methodOverride("_method"));
app.engine("ejs",ejsMate);
app.use(express.static(path.join(__dirname,"/public")));


app.listen(8080, () => {
    console.log("Listening on 8080");
});

app.get("/", (req, res) => {
    res.send("Listening on 8080");
});

// app.get("/testlisting", async (req, res) => {
//     let samplelisting = new Listing({
//         title: "Villa la Vida",
//         description: "This Is My irst Villa",
//         price:1200,
//         location:"Its A Secret",
//         country:"India",
//     });
//    await samplelisting.save();
//    console.log("Successful testing");
//    res.send("Testing Done");

// });

// app.get("listings",(req,res)=>{
//      Listing.find({}).then((res) =>{
//         console.log(res);
//      });
// });



// index route 
app.get("/listings", async (req, res) => {
    const alllistings = await Listing.find({});
    res.render("listings/index.ejs",{alllistings});
      
  });
  

// new listing create route 
app.get("/listings/new",(req,res)=>{
    res.render("listings/new.ejs");
})


// individual post route 
// app.js

app.get("/listings/:id", async (req, res) => {
    let { id } = req.params;
    // Populate reviews along with the listing
    const showdata = await Listing.findById(id).populate("reviews");
    res.render("listings/show.ejs", { showdata });
});



// create route 
app.post("/listings", async (req,res)=>{
    const newlisting = new Listing(req.body.listing);
    await newlisting.save();
    res.redirect("/listings")
    console.log(newlisting)
});

app.get("/listings/:id/edit", async (req,res)=>{
    let {id} = req.params;
    const showdata = await Listing.findById(id);
    res.render("listings/edit.ejs",{showdata});
})

// update route 
app.put("/listings/:id/edit", async (req,res)=>{
    let {id} = req.params;
    await Listing.findByIdAndUpdate(id, { ...req.body.listing });
    res.redirect(`/listings/${id}`);
})

//Delete route
app.delete('/listings/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await Listing.findByIdAndDelete(id);
        res.redirect('/listings');
    } catch (error) {
        console.error('Error deleting listing:', error);
        res.status(500).send('Internal Server Error');
    }
});

app.post("/listings/:id/reviews", async (req, res) => {
  let listing = await Listing.findById(req.params.id);
  let newReview = new Review(req.body.review);

  listing.reviews.push(newReview);
  await newReview.save();
  await listing.save();

  console.log("New review Saved");
  

  res.redirect(`/listings/${req.params.id}`);
});


// delete review route
app.delete("/listings/:id/reviews/:reviewId", async (req, res) => {
    let { id, reviewId } = req.params;
    // Remove review from Listing's reviews array as well
    await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
    await Review.findByIdAndDelete(reviewId);
    res.redirect(`/listings/${id}`);
});

