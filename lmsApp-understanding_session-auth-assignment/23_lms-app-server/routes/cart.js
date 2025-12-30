import express from "express";
import Session from "../models/Session.js";
import Cart from "../models/Cart.js";
import mongoose from "mongoose";
const router = express.Router();

export const validateSession = async (req, res, next) => {
  try {
    const sid = req.signedCookies?.sid;

    if (!sid || !mongoose.isValidObjectId(sid))
      return res.status(400).json({ message: "cookies not found." });

    const session = await Session.findOne({ _id: sid }).lean();
    if (!session) return res.status(400).json({ message: "cookies expired." });

    const guestId = session.guestId || sid;
    const cart = await Cart.findOne({ guestId: guestId }).lean();
    if (!cart) return res.status(400).json({ message: "cookies expired.." });

    req.cart = cart;
    next();
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: "something went wrong." });
  }
};

// GET cart
router.get("/", validateSession, async (req, res) => {
  console.log("get all cartItems");
  //Add your code here
  try {
    const cartItems = await Cart.findOne(
      { _id: req.cart._id },
      { createdAt: 1, courses: 1, _id: 0 }
    )
      .populate({ path: "courses.courseId", select: "name price image " })
      .populate({ path: "guestId", select: "name email" })
      .lean();

    return res.json(cartItems);
  } catch (err) {
    res.status(500).json({ message: "something sent wrong!" });
    throw err;
  }
});

// Add to cart
router.post("/", validateSession, async (req, res) => {
  //Add your code here
  const { courseId } = req.body;
  if (!courseId || !mongoose.isValidObjectId(courseId))
    return res.status(400).json({ err: "courseId is required." });

  try {
    let cartItems = await Cart.findOneAndUpdate(
      {
        _id: req.cart._id,
        "courses.courseId": courseId,
      },
      {
        $inc: { "courses.$.quantity": 1 },
      },
      {
        new: true,
        select: "createdAt courses -_id",
      }
    )
      .populate({
        path: "courses.courseId",
        select: "name price image ",
      })
      .lean();

    if (!cartItems) {
      cartItems = await Cart.findOneAndUpdate(
        { _id: req.cart._id },
        {
          $push: { courses: { courseId, quantity: 1 } },
        },
        {
          new: true,
          select: "createdAt courses -_id",
        }
      )
        .populate({
          path: "courses.courseId",
          select: "name price image ",
        })
        .lean();
    }

    res.status(201).json(cartItems);
  } catch (err) {
    res.status(500).json({ message: "something sent wrong!" });
    throw err;
  }
});

// Remove course from cart
router.delete("/:courseId", validateSession, async (req, res) => {
  console.log("remove course");

  const { courseId } = req.params;

  if (!mongoose.isValidObjectId(courseId)) {
    return res.status(400).json({ err: "Invalid courseId" });
  }

  try {
    const cartItems = await Cart.findOneAndUpdate(
      { _id: req.cart._id },
      { $pull: { courses: { courseId } } },
      { new: true, select: "createdAt courses -_id" }
    ).populate("courses.courseId", "name price image");

    console.log(cartItems);

    res.status(201).json(cartItems);
  } catch (err) {
    res.status(500).json({ message: "something sent wrong!" });
    throw err;
  }
});

// Clear cart
router.delete("/", validateSession, async (req, res) => {
  console.log("delete all");
  //Add your code here
  try {
    const cartItems = await Cart.findOneAndUpdate(
      { _id: req.cart._id },
      { $set: { courses: [] } }
    );

    res.status(201).json(cartItems);
  } catch (err) {
    res.status(500).json({ message: "something sent wrong!" });
    throw err;
  }
});

export default router;
