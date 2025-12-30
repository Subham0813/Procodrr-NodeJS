import mongoose, { Schema } from "mongoose";

const cartSchema = new mongoose.Schema(
  {
    guestId: {
      type: Schema.Types.ObjectId,
      ref:"User",
      default:null
    },
    expiresAt: {
      type: Date,
      default: Date.now,
      expires: 3600,
    },
    courses: [
      {
        courseId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Course",
          required: true,
        },
        quantity: {
          type: Number,
          default: 1,
        },
      },
    ],
  },
  { timestamps: true }
);

const Cart = mongoose.model("Cart", cartSchema);

export default Cart;
