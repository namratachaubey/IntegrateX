import { Router } from "express";
import WebhookEvent from "../models/WebhookEvent.js";
const router = Router();
router.post("/:endpoint", async (req, res, next) => {
  try {
    const event = await WebhookEvent.create({
      endpoint: req.params.endpoint, method: req.method,
      headers: { "content-type": req.get("content-type"), "user-agent": req.get("user-agent") },
      body: req.body
    });
    res.status(202).json({ received: true, eventId: event._id, message: "Webhook event stored." });
  } catch (e) { next(e); }
});
router.get("/", async (_req, res, next) => {
  try { res.json(await WebhookEvent.find().sort({ receivedAt: -1 }).limit(50).lean()); } catch (e) { next(e); }
});
export default router;
