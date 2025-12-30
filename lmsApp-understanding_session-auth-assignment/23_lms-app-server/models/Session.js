import { Schema, model } from "mongoose";

const sessionSchema = new Schema({
  guestId: {
    type: Schema.Types.ObjectId,
    ref:"User",
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 3600,
  },
  expiry : {
    type: Date,
    default: () => new Date(Date.now() + 3600*1000)
  }
},);

const Session = model("Session", sessionSchema);
export default Session;
