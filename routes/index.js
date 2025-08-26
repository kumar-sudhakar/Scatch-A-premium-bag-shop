const express = require("express");
const router = express.Router();
const isLoggedIn = require("../middlewares/isLoggedIn");
const productModel = require("../models/product-model");
const userModel = require("../models/user-model");

// Homepage
router.get("/", function (req, res) {
  res.render("index", { loggedin: false });
});

// Cart page
router.get("/cart", isLoggedIn, async function (req, res) {
  try {
    let user = await userModel
      .findOne({ email: req.user.email })
      .populate("cart.product");

    res.render("cart", { user });
  } catch (err) {
    console.error("Error fetching cart:", err);
    req.flash("error", "Something went wrong while fetching cart.");
    res.redirect("/");
  }
});

// Add to cart
router.get("/addtocart/:productid", isLoggedIn, async function (req, res) {
  try {
    let user = await userModel.findOne({ email: req.user.email });
    const product = await productModel.findById(req.params.productid);

    if (!product) {
      req.flash("error", "Product not found.");
      return res.redirect("/shop");
    }

    user.cart.push({ product: req.params.productid, quantity: 1 });
    await user.save();

    req.flash("success", "Added to cart");
    res.redirect("/shop");
  } catch (err) {
    console.error("Error adding to cart:", err);
    req.flash("error", "Something went wrong while adding to cart.");
    res.redirect("/shop");
  }
});

// ✅ Shop page (with sorting + create product button for owner)
router.get("/shop", isLoggedIn, async function (req, res) {
  try {
    const sortby = req.query.sortby || "popular"; // always defined
    let products = await productModel.find();

    // Apply sorting
    if (sortby === "newest") {
      products = products.sort((a, b) => b.createdAt - a.createdAt);
    } else if (sortby === "lowtohigh") {
      products = products.sort((a, b) => a.price - b.price);
    } else if (sortby === "hightolow") {
      products = products.sort((a, b) => b.price - a.price);
    }

    res.render("shop", {
      products,
      sortby, // send to EJS
      isOwner: req.user && req.user.role === "owner", // for create button
    });
  } catch (err) {
    console.error("Error fetching products:", err);
    req.flash("error", "Something went wrong while fetching products.");
    res.redirect("/");
  }
});

// Update quantity
router.get("/updatequantity/:productid", isLoggedIn, async function (req, res) {
  const { productid } = req.params;
  const { action } = req.query;

  try {
    let user = await userModel.findOne({ email: req.user.email });
    let cartItem = user.cart.find(
      (item) => item.product.toString() === productid.toString()
    );

    if (!cartItem) {
      req.flash("error", "Product not found in cart.");
      return res.redirect("/cart");
    }

    if (action === "increase") {
      cartItem.quantity += 1;
    } else if (action === "decrease") {
      if (cartItem.quantity > 1) {
        cartItem.quantity -= 1;
      } else {
        // Remove item if quantity drops to 0
        user.cart = user.cart.filter(
          (item) => item.product.toString() !== productid.toString()
        );
      }
    }

    await user.save();
    req.flash("success", "Quantity updated successfully.");
    res.redirect("/cart");
  } catch (err) {
    console.error("Error updating quantity:", err);
    req.flash("error", "Something went wrong while updating quantity.");
    res.redirect("/cart");
  }
});

module.exports = router;
