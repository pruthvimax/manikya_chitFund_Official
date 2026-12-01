import AuctionSeen from "../models/AuctionSeen.js";

/* how long a member can still see an ended auction after first seeing it */
export const SEEN_KEEP_MS = 60 * 60 * 1000;

/* notification ids (as strings) that this member saw more than an hour ago */
export const expiredIdsFor = async (userid) => {
  if (!userid) return new Set();
  const rows = await AuctionSeen.find({
    userid: String(userid),
    firstSeenAt: { $lt: new Date(Date.now() - SEEN_KEEP_MS) },
  })
    .select("notificationId")
    .lean();
  return new Set(rows.map((r) => String(r.notificationId)));
};
