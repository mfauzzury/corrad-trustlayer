import { Router } from "express";

import { metricsHandler } from "../observability/metrics.js";
import { sendOk } from "../utils/responses.js";

export const healthRouter = Router();

healthRouter.get("/health", (_req, res) => {
  sendOk(res, { status: "ok", timestamp: new Date().toISOString() });
});

healthRouter.get("/metrics", metricsHandler);
