const express = require("express");
const session = require("express-session");
const flash = require("connect-flash");

const app = express();
const sessionOptions = {
    secret: "mysupersecret",
    resave: false,
    saveUninitialized: true
}

app.use(session(sessionOptions));
app.use(flash());
 

app.get("/register",(req,res)=>{
    let {name = "anonmyous"}= req.query;
    req.session.name = name;
    console.log(req.session.name );
    res.redirect("/hello");
})

app.get("/hello",(req,res)=>{
    res.send(`hello ${req.session.name }`)
})

// app.get("/reqcount",(req,res)=>{
//     if(req.session.count){
//         req.session.count++;
//     }else{
//         req.session.count=1;
//     }
//     res.send(`You sent A Request ${req.session.count} times`);
// })

// app.get("/test", (req, res) => {
//     res.send("Test Successful");
// });

app.listen(3000, () => {
    console.log("Listening on 3000");
});
