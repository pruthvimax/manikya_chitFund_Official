import express from "express";
import { markSeen } from "../controllers/auctionSeenController.js";

const router = express.Router();

router.post("/mark", markSeen);

export default router;
