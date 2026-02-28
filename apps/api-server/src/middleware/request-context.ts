import { randomUUID } from "node:crypto";

import type { NextFunction, Response } from "express";

import { env } from "../config/env.js";
import type { AuthedRequest } from "../types.js";

function getHeader(req: AuthedRequest, name: string): string | undefined {
  const value = req.headers[name.toLowerCase()];
  if (Array.isArray(value)) return value[0];
  if (typeof value === "string") return value;
  return undefined;
}

export function attachRequestContext(req: AuthedRequest, res: Response, next: NextFunction) {
  const inboundId = getHeader(req, env.requestIdHeader);
  const requestId = inboundId && inboundId.trim().length > 0 ? inboundId : randomUUID();

  req.requestId = requestId;
  res.setHeader(env.requestIdHeader, requestId);

  next();
}

export function requestLogger(req: AuthedRequest, res: Response, next: NextFunction) {
  const started = process.hrtime.bigint();

  res.on("finish", () => {
    const elapsedMs = Number(process.hrtime.bigint() - started) / 1_000_000;

    const log = {
      ts: new Date().toISOString(),
      level: "info",
      event: "http_request",
      request_id: req.requestId,
      method: req.method,
      path: req.originalUrl,
      status_code: res.statusCode,
      duration_ms: Number(elapsedMs.toFixed(2)),
      ip: req.ip,
      user_agent: req.get("user-agent"),
      user_id: req.auth?.userId,
      user_email: req.auth?.email,
      auth_provider: req.auth?.provider ?? "local",
    };

    console.log(JSON.stringify(log));
  });

  next();
}
