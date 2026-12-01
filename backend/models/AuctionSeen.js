import mongoose from "mongoose";

/* =========================================================
   "SEEN ONCE" (member side)
   The first time a member sees the result / winner / bid history of an
   ended auction, the time is saved here. One hour later that auction is
   removed from THAT member's lists (card, bids, winner, spin result).
   Admin and the other members are not affected. Nothing is ever deleted
   from the auction itself.
========================================================= */
const auctionSeenSchema = new mongoose.Schema({
  userid: { type: String, required: true },
  notificationId: { type: mongoose.Schema.Types.ObjectId, required: true },
  firstSeenAt: { type: Date, default: Date.now },
});

auctionSeenSchema.index({ userid: 1, notificationId: 1 }, { unique: true });

export default mongoose.model("AuctionSeen", auctionSeenSchema);
