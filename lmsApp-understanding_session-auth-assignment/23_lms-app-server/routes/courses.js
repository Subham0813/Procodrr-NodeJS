import express from "express";
import Course from "../models/Course.js";
import Cart from "../models/Cart.js";
import Session from "../models/Session.js";

export const createSession = async (doc = {}) => {
  try {
    const session = await Session.create(doc)
    await Cart.insertOne({ guestId:session._id, courses: [] });

    return session;
  } catch (err) {
    throw err
  }
};

const router = express.Router();

// GET all courses
router.get("/", async (req, res) => {
  try {
    if (!req.signedCookies?.sid) {
      //create session, create guestId, store
      const { _id:sid, expiry } = await createSession();

      res.cookie("sid", sid, {
        httpOnly: true,
        sameSite: "lax",
        secure: true,
        expires: new Date(expiry),
        path: "/",
        signed: true,
      });
    }
    const courses = await Course.find();
    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
