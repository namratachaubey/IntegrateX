import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import requestRoutes from "./src/routes/requestRoutes.js";
import configRoutes from "./src/routes/configRoutes.js";
import webhookRoutes from "./src/routes/webhookRoutes.js";
import monitoringRoutes from "./src/routes/monitoringRoutes.js";

dotenv.config();
const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => res.json({
  status: "ok", service: "IntegrateX API", database: mongoose.connection.readyState === 1 ? "connected" : "disconnected"
}));
app.use("/api/requests", requestRoutes);
app.use("/api/configs", configRoutes);
app.use("/api/webhooks", webhookRoutes);
app.use("/api/monitoring", monitoringRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || "Internal server error" });
});

const PORT = process.env.PORT || 5000;
mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/integratex")
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log(`IntegrateX API running at http://localhost:${PORT}`));
  })
  .catch(err => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });
