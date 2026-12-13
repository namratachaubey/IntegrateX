import mongoose from "mongoose";
const RequestLogSchema = new mongoose.Schema({
  method: String, url: String, status: Number, durationMs: Number,
  success: Boolean, error: String, createdAt: { type: Date, default: Date.now }
});
export default mongoose.model("RequestLog", RequestLogSchema);
