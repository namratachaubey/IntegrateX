import { Router } from "express";
import RequestLog from "../models/RequestLog.js";
import WebhookEvent from "../models/WebhookEvent.js";
const router = Router();
router.get("/summary", async (_req, res, next) => {
  try {
    const logs = await RequestLog.find().sort({ createdAt: -1 }).limit(100).lean();
    const total = logs.length;
    const successful = logs.filter(x => x.success).length;
    const failed = total - successful;
    const avgLatency = total ? Math.round(logs.reduce((sum, x) => sum + (x.durationMs || 0), 0) / total) : 0;
    const webhooks = await WebhookEvent.countDocuments();
    const recent = logs.slice(0, 12).reverse().map(x => ({ time: x.createdAt, durationMs: x.durationMs, success: x.success }));
    res.json({ total, successful, failed, successRate: total ? Math.round(successful / total * 100) : 0, avgLatency, webhooks, recent });
  } catch (e) { next(e); }
});
export default router;
