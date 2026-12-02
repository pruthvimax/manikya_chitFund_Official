import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    groupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Group",
      required: true,
    },

    // AUCTION END DATE
    // Format: DD-MM-YYYY
    auctionEndDate: {
      type: String,
      required: true,
    },

    // AUCTION END TIME
    // Format: HH:MM
    auctionEndTime: {
      type: String,
      required: true,
    },

    // =========================================================
    // BID LIMITS (Admin manually sets)
    // =========================================================

    // Minimum / starting bid amount
    minBidAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    // Maximum / ending bid amount
    maxBidAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    message: {
      type: String,
      required: true,
    },

    status: {
      type: String,
      default: "active",
    },

    // BID NOW PAGE SWITCH (admin).
    // true  = members can bid in the app (the Bid Now page works as always)
    // false = the Bid Now page is closed for this auction; members see the
    //         live video link (Google Meet / Zoom ... from the message) instead.
    bidNowEnabled: {
      type: Boolean,
      default: true,
    },

    // WHO CAN SEE THIS NOTIFICATION (admin).
    // empty list = every member of the group (as always)
    // list of member userids = only those members see this notification,
    // its Bid Now / Bid Room, the Meet link and the winner result.
    // Meet spin panel: groupMemberIds the admin put on the wheel by hand
    // (empty = wheel is filled from Bid records as always)
    meetSpinIds: { type: [String], default: [] },
    meetSpinBid: { type: Number, default: 0 },

    audienceMemberIds: {
      type: [String],
      default: [],
    },

    // AUCTION START (admin). Only used for the countdown reminders
    // (1 day ... 10 sec before). Empty = no reminders (old notifications).
    // startDate: DD-MM-YYYY   startTime: HH:MM   (India time)
    startDate: { type: String, default: "" },
    startTime: { type: String, default: "" },

    // reminder keys already sent (so none goes out twice)
    remindersSent: { type: [String], default: [] },
    remindersDone: { type: Boolean, default: false },

    // =========================================================
    // WINNER DETAILS (Admin manually enters after auction ends)
    // =========================================================

    // Winner member name
    winnerName: {
      type: String,
      default: "",
    },

    // Winner member / user ID
    winnerId: {
      type: String,
      default: "",
    },

    // Winner group ID number
    winnerGroupId: {
      type: String,
      default: "",
    },

    // Winner bid amount
    winnerBidAmount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model(
  "Notification",
  notificationSchema
);