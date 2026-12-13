import { Router } from "express";
import mongoose from "mongoose";
import ApiConfig from "../models/ApiConfig.js";
import { executeRequest } from "../utils/executeRequest.js";
const router = Router();
router.get("/", async (_req, res, next) => {
  try { res.json(await ApiConfig.find().sort({ updatedAt: -1 }).lean()); } catch (e) { next(e); }
});
router.post("/", async (req, res, next) => {
  try {
    const { name, method, url, headers, params, body } = req.body || {};
    if (!name?.trim() || !url?.trim()) return res.status(400).json({ message: "Name and URL are required." });
    res.status(201).json(await ApiConfig.create({ name, method, url, headers, params, body }));
  } catch (e) { next(e); }
});
router.put("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid configuration id." });
    const updated = await ApiConfig.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ message: "Saved request not found." });
    res.json(updated);
  } catch (e) { next(e); }
});
router.delete("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid configuration id." });
    const deleted = await ApiConfig.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Saved request not found." });
    res.json({ message: "Saved request deleted." });
  } catch (e) { next(e); }
});
router.post("/:id/run", async (req, res, next) => {
  try {
    const config = await ApiConfig.findById(req.params.id).lean();
    if (!config) return res.status(404).json({ message: "Saved request not found." });
    res.json(await executeRequest(config));
  } catch (e) { next(e); }
});
export default router;
