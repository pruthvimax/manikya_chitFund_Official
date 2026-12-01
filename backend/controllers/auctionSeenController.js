import mongoose from "mongoose";
import AuctionSeen from "../models/AuctionSeen.js";
import Notification from "../models/Notification.js";
import { startMs } from "../utils/startLock.js";

/* =========================================================
   POST /api/auction-seen/mark   { userid, notificationId }
   The member app calls it when the member sees the result / winner /
   bid history of an ENDED auction. Only the FIRST time is kept.
   A live auction is ignored (it can never be hidden by this).
========================================================= */
export const markSeen = async (req, res) => {
  try {
    const userid = String(req.body?.userid || "").trim();
    const nid = String(req.body?.notificationId || "").trim();
    if (!userid || !mongoose.Types.ObjectId.isValid(nid)) {
      return res.status(400).json({ success: false, message: "userid and notificationId are required" });
    }

    const n = await Notification.findById(nid)
      .select("auctionEndDate auctionEndTime winnerName")
      .lean();
    if (!n) return res.json({ success: true, ignored: true });

    const end = startMs(n.auctionEndDate, n.auctionEndTime);
    const ended = Boolean(n.winnerName) || (end !== null && end <= Date.now());
    if (!ended) return res.json({ success: true, ignored: true });

    await AuctionSeen.updateOne(
      { userid, notificationId: nid },
      { $setOnInsert: { firstSeenAt: new Date() } },
      { upsert: true }
    );
    return res.json({ success: true });
  } catch (err) {
    console.error("AUCTION SEEN ERROR:", err?.message || err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};
