const express = require("express");
const bcrypt = require("bcrypt");
const ownerModel = require("../models/owner-model");
const router = express.Router();

// Create owner route
router.post("/register", async (req, res) => {
    try {
        // Check if any owner already exists
        let owners = await ownerModel.find();
        if (owners.length > 0) {
            return res.status(403).send("You don't have permission to create a new owner");
        }

        
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).send("Please provide username, email, and password");
        }

        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create new owner
        const newOwner = await ownerModel.create({
            username,
            email,
            password: hashedPassword,
        });

        res.status(201).send({ message: "Owner created successfully", owner: newOwner });
    } catch (err) {
        console.error(err);
        res.status(500).send("Server error");
    }
});

// Optional: GET page for creating products
router.get("/admin", function(req, res) {
    let success = req.flash("success");
    res.render("createproducts", { success });
});

module.exports = router;
