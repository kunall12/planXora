function isLoggedIn(req,res,next){
    if(!req.session.userId){
        return res.send("please login first");
    }
    next();
}

function isAdmin(req, res, next) {

    // Check if user is logged in
    if (!req.session.userId) {
        return res.redirect("/login");
    }

    // Check if user role is admin
    if (req.session.role !== "admin") {
        return res.status(403).send("Access denied. Admin only.");
    }

    next();
}

module.exports={isLoggedIn,isAdmin};