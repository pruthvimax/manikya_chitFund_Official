import Group from "../models/Group.js";
import ChitScheme from "../models/ChitScheme.js";
import MoreSetting from "../models/MoreSetting.js";
import Notification from "../models/Notification.js";
import PushToken from "../models/PushToken.js";
import { sendPush } from "./pushNotifier.js";
import { parseIstDateTime, prettySpinTime } from "./spinAnnounce.js";

/* =========================================================
   AUCTION START REMINDERS (push to the members' phones)

   Every 5 seconds: for every active notification that has an auction
   START date/time, sends the countdown reminders to the members who can
   see it (all members, or only the ones the admin selected):
   1 day, Today 8:00 AM, 2 hrs, 1 hr, 30, 15, 10, 5, 3, 2, 1 min,
   50, 30 and 10 seconds before the start.

   - Each reminder is claimed in the database first, so it goes out once.
   - A reminder that is already too late (admin created the notification
     late, or the server was asleep) is skipped, never sent as a wrong
     "10 minutes" text.
   - The message follows the admin switch "Show Group ID to members"
     (Chit Schemes page): OFF = chit value only, ON = Group ID.
   - Nothing about auctions, bids or members is changed.
========================================================= */

const CHECK_EVERY_MS = 5 * 1000;
const IST_MS = 5.5 * 60 * 60 * 1000;
const MIN = 60 * 1000;
const HOUR = 60 * MIN;

// offsets before the start, biggest first
export const STAGES = [
  { key: "d1", ms: 24 * HOUR, text: "tomorrow" },
  { key: "h2", ms: 2 * HOUR, text: "in 2 hours" },
  { key: "h1", ms: HOUR, text: "in 1 hour" },
  { key: "m30", ms: 30 * MIN, text: "in 30 minutes" },
  { key: "m15", ms: 15 * MIN, text: "in 15 minutes" },
  { key: "m10", ms: 10 * MIN, text: "in 10 minutes" },
  { key: "m5", ms: 5 * MIN, text: "in 5 minutes" },
  { key: "m3", ms: 3 * MIN, text: "in 3 minutes" },
  { key: "m2", ms: 2 * MIN, text: "in 2 minutes" },
  { key: "m1", ms: MIN, text: "in 1 minute" },
  { key: "s50", ms: 50 * 1000, text: "in 50 seconds" },
  { key: "s30", ms: 30 * 1000, text: "in 30 seconds" },
  { key: "s10", ms: 10 * 1000, text: "in 10 seconds" },
];

/* "₹5 Lakh" - the chit value shown instead of the Group ID */
export const chitValueText = (amount) => {
  const n = Number(amount);
  if (!Number.isFinite(n) || n <= 0) return "";
  if (n >= 10000000) return `\u20B9${+(n / 10000000).toFixed(2)} Crore`;
  if (n >= 100000) return `\u20B9${+(n / 100000).toFixed(2)} Lakh`;
  return `\u20B9${n.toLocaleString("en-IN")}`;
};

/* every reminder moment of one auction start */
export const buildTriggers = (startMs) => {
  const list = STAGES.map((st) => ({ key: st.key, at: startMs - st.ms, text: st.text }));

  // "Today" = 8:00 AM India time on the auction day (only if the start is later than that)
  const ist = new Date(startMs + IST_MS);
  const today8 = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate(), 8, 0, 0) - IST_MS;
  if (today8 < startMs) list.push({ key: "today", at: today8, text: "today" });

  return list.sort((a, b) => a.at - b.at);
};

/* the push message of one reminder */
export const buildMessage = (trigger, { who: whoText, startTime }) => {
  const when = prettySpinTime(startTime);
  const who = whoText || "Your chit";
  if (trigger.key === "today") {
    return { title: `Auction is TODAY at ${when}`, body: `${who} auction starts at ${when}. Be ready!` };
  }
  if (trigger.key === "d1") {
    return { title: `Auction starts tomorrow at ${when}`, body: `${who} auction starts tomorrow at ${when}.` };
  }
  return { title: `Auction starts ${trigger.text}`, body: `${who} auction starts at ${when}. Get ready!` };
};

const claim = async (id, key) => {
  const res = await Notification.updateOne(
    { _id: id, remindersSent: { $ne: key } },
    { $addToSet: { remindersSent: key } }
  );
  return (res.modifiedCount || 0) > 0;
};

const tick = async () => {
  const now = Date.now();

  const list = await Notification.find({
    status: "active",
    startDate: { $exists: true, $ne: "" },
    remindersDone: { $ne: true },
  }).lean();

  for (const n of list) {
    try {
      const start = parseIstDateTime(n.startDate, n.startTime);
      if (!start) continue;
      const startMs = start.getTime();

      if (now >= startMs) {
        await Notification.updateOne({ _id: n._id }, { $set: { remindersDone: true } });
        continue;
      }

      const sent = new Set(n.remindersSent || []);
      const due = buildTriggers(startMs).filter((t) => t.at <= now && !sent.has(t.key));
      if (due.length === 0) continue;

      // the latest due one is the right one now; the older ones are skipped silently
      const imminent = due[due.length - 1];
      let sendIt = false;
      for (const t of due) {
        const ok = await claim(n._id, t.key);
        if (ok && t === imminent) sendIt = true;
      }

      const lateBy = now - imminent.at;
      const offset = startMs - imminent.at;
      const tolerance = imminent.key === "today" ? HOUR : Math.max(8000, Math.min(90 * 1000, offset / 2));
      if (!sendIt || lateBy > tolerance) continue;

      const group = await Group.findById(n.groupId).lean();
      if (!group) continue;

      const chosen = (n.audienceMemberIds || []).map(String);
      let userids = (group.members || []).map((m) => String(m.memberId));
      if (chosen.length > 0) userids = userids.filter((id) => chosen.includes(id));
      if (userids.length === 0) continue;

      const tokens = await PushToken.find({ userid: { $in: userids } }).lean();
      if (tokens.length === 0) continue;

      // admin switch: show the Group ID, or only the chit value (default)
      const flag = await MoreSetting.findOne({ key: "showGroupIdToMembers" }).lean();
      let who = "";
      if (flag?.value === true) {
        who = `Group ${group.groupId}`;
      } else {
        const scheme = await ChitScheme.findOne({ chitId: group.chitId }).lean();
        const chit = chitValueText(scheme?.chitAmount);
        who = chit ? `${chit} chit` : "";
      }
      const msg = buildMessage(imminent, { who, startTime: n.startTime });

      await sendPush(tokens, { title: msg.title, body: msg.body, data: { route: "/notifications" } });
    } catch (err) {
      console.error("AUCTION REMINDER ERROR:", err?.message || err);
    }
  }
};

let timer = null;

export const startAuctionReminders = () => {
  if (timer) return;
  timer = setInterval(() => {
    tick().catch((err) => console.error("AUCTION REMINDER TICK ERROR:", err?.message || err));
  }, CHECK_EVERY_MS);
  console.log("⏰ Auction reminder worker started");
};
