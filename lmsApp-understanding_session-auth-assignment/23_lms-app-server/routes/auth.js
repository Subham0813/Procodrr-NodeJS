import express from "express";
import User from "../models/User.js";
import Session from "../models/Session.js";
import Cart from "../models/Cart.js";
import mongoose from "mongoose";

const router = express.Router();

// Register new user
router.post("/register", async (req, res) => {
  try {
    const { email, password, name } = req.body;
    console.log(req.body);
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Create new user
    const user = new User({
      email,
      password,
      name,
    });

    await user.save();

    res.status(201).json({
      message: "User registered successfully",
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
      },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
});

// Login user
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const expiry = Date.now() + 30 * 24 * 3600 * 1000;
    let session = await Session.findOne({ userId: user._id });
    let cart = await Cart.findOne({ guestId: user._id });

    if (!session) {
      const sid = req.signedCookies.sid;
      if (sid && mongoose.isValidObjectId(sid))
        session = await Session.findOne({ _id: sid });
      else session = await Session.create({ userId: user._id, expiry });

      res.cookie("sid", session.id, {
        httpOnly: true,
        sameSite: "lax",
        secure: true,
        expires: new Date(expiry),
        path: "/",
        signed: true,
      });
    }

    if (!cart) {
      cart = await Cart.create({ guestId: user._id, courses: [] });
    }

    console.log(new Date(session.createdAt).toString());

    session.guestId = user._id;
    session.expiry = expiry;

    session.createdAt = expiry;
    cart.expiresAt = expiry;

    session = await session.save();
    cart = await cart.save();

    console.log(session.createdAt, cart.expiresAt);

    res.json({
      message: "Login successful",
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/logout", async (req, res) => {
  try {
    await Session.findOneAndDelete({ guestId: req.body.id });
    res.clearCookie("sid").json({ message: "Logout successful" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
