const express = require("express");
const router = express.Router();

const Event = require("../models/Event");
const Registration = require("../models/Registration");
const { isLoggedIn } = require("../middleware/authMiddleware");

router.get("/create-event", isLoggedIn, (req, res) => {
    res.render("createEvent");
});

router.post("/create-event", isLoggedIn, async (req, res) => {

    const { title, description, date, location } = req.body;

    try {

        const newEvent = new Event({
            title,
            description,
            date,
            location,
            createdBy: req.session.userId
        });

        await newEvent.save();

        req.flash("success", "Event created successfully");
        res.redirect("/events");
    } catch (error) {

        console.log(error);
        res.send("Error creating event");

    }

});


router.get("/events", async (req, res) => {
    try {
        const events = await Event.find();
        res.render("events", { events });
    } catch (err) {
        console.log(err);
        res.send("error loading events");
    }
});

router.get("/events/:id", async (req, res) => {

    const event = await Event.findById(req.params.id)
        .populate("createdBy");

    const registrations = await Registration.find({
        event: req.params.id
    }).populate("user");

    const registrationsCount = registrations.length;

    let isRegistered = false;

    if (req.session.userId) {

        const existing = await Registration.findOne({
            event: req.params.id,
            user: req.session.userId
        });

        if (existing) {
            isRegistered = true;
        }

    }

    res.render("eventDetails", {
        event,
        registrations,
        registrationsCount,
        isRegistered
    });

});

router.post("/events/:id/cancel-registration", isLoggedIn, async (req, res) => {

    await Registration.findOneAndDelete({
        event: req.params.id,
        user: req.session.userId
    });

    req.flash("success", "Registration cancelled");

    res.redirect(`/events/${req.params.id}`);

});

//edit route
router.get("/events/:id/edit", isLoggedIn, async (req, res) => {

    const event = await Event.findById(req.params.id);
    if (event.createdBy.toString() !== req.session.userId) {
        return res.send("You cannot edit this event");
    }
    res.render("editEvent", { event });

});

router.put("/events/:id", isLoggedIn, async (req, res) => {

    const { title, description, date, location } = req.body;

    await Event.findByIdAndUpdate(req.params.id, {
        title,
        description,
        date,
        location
    });

    res.redirect("/events/" + req.params.id);

});

//delete event route
router.delete("/events/:id", isLoggedIn, async (req, res) => {

    const event = await Event.findById(req.params.id);

    // allow if creator OR admin
    if (
        event.createdBy.toString() !== req.session.userId &&
        req.session.role !== "admin"
    ) {
        return res.send("You cannot delete this event");
    }

    await Registration.deleteMany({ event: req.params.id });

    await Event.findByIdAndDelete(req.params.id);

    res.redirect("/events");

});

router.post("/events/:id/register", isLoggedIn, async (req, res) => {

    const eventId = req.params.id;
    const userId = req.session.userId;

    try {
        const event = await Event.findById(eventId);

        if (event.createdBy.toString() === userId) {
            return res.send("You cannot register for your own event");
        }

        const existingRegistration = await Registration.findOne({
            user: userId,
            event: eventId
        });

        if (existingRegistration) {
            return res.send("You already registered for this event");
        }

        const registration = new Registration({
            user: userId,
            event: eventId
        });

        await registration.save();

        req.flash("success", "Registered for event");
        res.redirect("/events/" + req.params.id);

    } catch (error) {

        console.log(error);
        res.send("Registration failed");

    }

});

//user dashboard
router.get("/my-events", isLoggedIn, async (req, res) => {

    const registrations = await Registration.find({
        user: req.session.userId
    }).populate("event");

    res.render("myEvents", { registrations });

});


//organizer dashboard
router.get("/organizer-dashboard", isLoggedIn, async (req, res) => {

    const events = await Event.find({
        createdBy: req.session.userId
    });

    const eventData = [];

    for (let event of events) {

        const registrations = await Registration.find({
            event: event._id
        }).populate("user");

        eventData.push({
            event,
            registrations,
            count: registrations.length
        });
    }

    res.render("organizerDashboard", { eventData });

});

//search
router.get("/search", async (req, res) => {

    const searchQuery = req.query.location;

    if(!searchQuery){
        return res.redirect("/events");
    }

    const events = await Event.find({
        location: { $regex: searchQuery, $options: "i" }
    });

    res.render("events", { events });

});

module.exports = router;