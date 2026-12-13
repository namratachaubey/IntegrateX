import mongoose from "mongoose";
const WebhookEventSchema = new mongoose.Schema({
  endpoint: { type: String, index: true },
  method: String,
  headers: mongoose.Schema.Types.Mixed,
  body: mongoose.Schema.Types.Mixed,
  receivedAt: { type: Date, default: Date.now }
});
export default mongoose.model("WebhookEvent", WebhookEventSchema);
