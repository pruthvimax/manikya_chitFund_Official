import express from "express";

import {
  addNotification,
  getNotifications,
  updateNotification,
  deleteNotification,
  deleteWinner,
  getUserNotifications,
  getGroupMembersLite,
} from "../controllers/notificationController.js";

const router = express.Router();

/* =========================================================
   ADMIN
========================================================= */

router.post(
  "/",
  addNotification
);

router.get(
  "/",
  getNotifications
);

router.put(
  "/:id",
  updateNotification
);

router.delete("/winner/:id", deleteWinner);

router.delete(
  "/:id",
  deleteNotification
);



/* =========================================================
   USER
========================================================= */

router.get(
  "/user/:userid",
  getUserNotifications
);

/* ADMIN: members of a group, for the "Selected members" picker */
router.get(
  "/group-members/:gid",
  getGroupMembersLite
);

export default router;