import mongoose from "mongoose";
const ApiConfigSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  method: { type: String, enum: ["GET","POST","PUT","PATCH","DELETE"], default: "GET" },
  url: { type: String, required: true },
  headers: { type: mongoose.Schema.Types.Mixed, default: {} },
  params: { type: mongoose.Schema.Types.Mixed, default: {} },
  body: { type: mongoose.Schema.Types.Mixed, default: null }
}, { timestamps: true });
export default mongoose.model("ApiConfig", ApiConfigSchema);
