const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const User = require("../models/User");


router.get("/register", (req, res) => {
  res.render("register");
});

router.get("/login", (req, res) => {
  res.render("login");
});


router.post("/register", async (req, res) => {

  const { name, email, password } = req.body;

  try {

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      name,
      email,
      password: hashedPassword
    });

    await newUser.save();

    req.flash("success", "Account created successfully");
    return res.redirect("/login");

  } catch (error) {

    console.log(error);
    res.send("Error registering user");

  }

});


router.post("/login", async (req, res) => {

  const { email, password } = req.body;

  const user = await User.findOne({ email });

  // check if user exists
  if (!user) {
    return res.send("User not found");
  }

  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    req.flash("error", "Invalid password");
    return res.redirect("/login");
  }

  req.session.userId = user._id;
  req.session.role = user.role;

  req.flash("success", "Login successful");
  res.redirect("/events");

});

router.get("/logout", (req, res) => {

    req.flash("success", "Logged out successfully");

    req.session.destroy((err) => {
        if (err) {
            console.log(err);
            return res.redirect("/events");
        }

        res.redirect("/events");
    });

});

module.exports = router;