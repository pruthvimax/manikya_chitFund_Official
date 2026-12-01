/* =========================================================
   AUCTION START LOCK (member view only)

   When the admin set an auction START date/time and that time has not
   come yet, the member's copy of the notification is marked locked:
   - locked: true, startsAt: <ms>   -> the app shows "Opens at ..." with a countdown
   - any link (Google Meet / Zoom ...) in the message is hidden until the start
   No start time = never locked (old notifications work as always).
   The admin's own list is not touched.
========================================================= */

const IST_MS = 5.5 * 60 * 60 * 1000;

const LINK_RE =
  /(https?:\/\/[^\s]+|(?:www\.|meet\.google\.com\/|zoom\.us\/|[a-z0-9-]+\.zoom\.us\/|teams\.microsoft\.com\/)[^\s]*)/gi;

// "DD-MM-YYYY" + "HH:MM" (India time) -> ms, or null
export const startMs = (date, time) => {
  const d = String(date || "").trim().split("-").map(Number);
  const t = String(time || "").trim().split(":").map(Number);
  if (d.length !== 3 || t.length !== 2 || [...d, ...t].some((x) => !Number.isInteger(x))) return null;
  return Date.UTC(d[2], d[1] - 1, d[0], t[0], t[1], 0, 0) - IST_MS;
};

const clock = (time) => {
  const [h, m] = String(time || "").split(":").map(Number);
  return `${String(h % 12 === 0 ? 12 : h % 12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
};

/* member copy: locked before the start, and the winner's NAME is shown only to
   the winner himself (everyone else sees the group member ID, chit value, bid amount) */
export const memberCopy = (n, userid, seenExpired = false) => {
  const v = lockView(n);
  // the member saw the result more than an hour ago: the notice itself stays
  // ("Auction ended"), but the winner details, the results and the bid history are gone
  if (seenExpired) {
    v.winnerName = "";
    v.winnerId = "";
    v.winnerGroupId = "";
    v.winnerGroupMemberId = "";
    v.winnerBidAmount = 0;
    v.resultHidden = true;
    return v;
  }
  if (v.winnerName && String(v.winnerId || "") !== String(userid || "")) v.winnerName = "Winner";
  return v;
};

/* member copy of one notification (plain object with startDate / startTime / message) */
export const lockView = (n) => {
  const at = startMs(n?.startDate, n?.startTime);
  if (at === null || Date.now() >= at) return { ...n, locked: false };
  return {
    ...n,
    locked: true,
    startsAt: at,
    message: String(n.message || "").replace(LINK_RE, `[link opens at ${clock(n.startTime)}]`),
  };
};
