import { Router } from "express";
import RequestLog from "../models/RequestLog.js";
import { executeRequest } from "../utils/executeRequest.js";
const router = Router();

router.post("/execute", async (req, res, next) => {
  try {
    const { method, url, headers, params, body } = req.body || {};
    if (!url) return res.status(400).json({ message: "A request URL is required." });
    const allowed = ["GET", "POST", "PUT", "PATCH", "DELETE"];
    if (!allowed.includes(String(method || "GET").toUpperCase())) return res.status(400).json({ message: "Unsupported HTTP method." });
    res.json(await executeRequest({ method, url, headers, params, body }));
  } catch (err) { next(err); }
});
router.get("/history", async (_req, res, next) => {
  try { res.json(await RequestLog.find().sort({ createdAt: -1 }).limit(50).lean()); }
  catch (err) { next(err); }
});
export default router;
