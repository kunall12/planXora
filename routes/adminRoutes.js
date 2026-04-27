const express = require("express");
const router = express.Router();

const User = require("../models/User");
const Event = require("../models/Event");
const Registration = require("../models/Registration");

const { isLoggedIn, isAdmin } = require("../middleware/authMiddleware");

router.get("/admin", isLoggedIn, isAdmin, async (req, res) => {

    const totalUsers = await User.countDocuments();
    const totalEvents = await Event.countDocuments();
    const totalRegistrations = await Registration.countDocuments();

    res.render("adminDashboard", {
        totalUsers,
        totalEvents,
        totalRegistrations
    });

});



module.exports = router;