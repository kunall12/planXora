const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const methodOverride = require("method-override");
const path = require("path");
const Event = require("./models/Event");


const app = express();
const authRoutes = require("./routes/authRoutes");
const eventRoutes = require("./routes/eventRoutes");
const adminRoutes = require("./routes/adminRoutes");
const flash = require("connect-flash");
const expressLayouts = require("express-ejs-layouts");

const { isLoggedIn,isAdmin } = require("./middleware/authMiddleware");


// MongoDB Connection
mongoose.connect("mongodb://127.0.0.1:27017/planxoraDB")
.then(() => {
    console.log("MongoDB Connected");
})
.catch((err) => {
    console.log(err);
});

// Middleware
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(expressLayouts);
app.set("layout","layout");

app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));

app.use(session({
    secret: "planxorasecret",
    resave: false,
    saveUninitialized: false
}));

app.use((req, res, next) => {

    res.locals.userId = req.session.userId;
    res.locals.role = req.session.role;

    next();

});

// Static folder
app.use(express.static(path.join(__dirname, "public")));
app.use(flash());
app.use((req, res, next) => {

    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");

    next();
});

app.use(async (req, res, next) => {

    res.locals.userId = req.session.userId;
    res.locals.role = req.session.role;

    if (req.session.userId) {

        const event = await Event.findOne({
            createdBy: req.session.userId
        });

        res.locals.isOrganizer = event ? true : false;

    } else {

        res.locals.isOrganizer = false;

    }

    next();

});

// Home Route
// app.get("/", (req, res) => {
//     res.send("Welcome to PlanXora 🚀");
// });
app.get("/", (req, res) => {
  res.redirect("/events");
});





app.use("/", authRoutes);
app.use("/",eventRoutes);
app.use("/", adminRoutes);


// Server
app.listen(3000, () => {
    console.log("Server running on port 3000");
});