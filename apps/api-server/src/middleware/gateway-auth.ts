import type { NextFunction, Response } from "express";

import { env } from "../config/env.js";
import type { AuthedRequest } from "../types.js";

function getHeader(req: AuthedRequest, name: string): string | undefined {
  const value = req.headers[name.toLowerCase()];
  if (Array.isArray(value)) return value[0];
  if (typeof value === "string") return value;
  return undefined;
}

function decodeUserInfo(rawUserInfo: string | undefined): Record<string, unknown> | null {
  if (!rawUserInfo) return null;
  try {
    const decoded = Buffer.from(rawUserInfo, "base64").toString("utf8");
    return JSON.parse(decoded) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function attachGatewayIdentity(req: AuthedRequest, _res: Response, next: NextFunction) {
  if (!env.gatewayAuthEnabled || !env.trustedGatewaySecret) {
    return next();
  }

  const gatewaySecret = getHeader(req, "x-gateway-secret");
  if (gatewaySecret !== env.trustedGatewaySecret) {
    return next();
  }

  const userInfo = decodeUserInfo(getHeader(req, "x-userinfo"));
  const userIdRaw =
    getHeader(req, "x-user-id") ?? (typeof userInfo?.sub === "string" ? userInfo.sub : undefined);
  const email =
    getHeader(req, "x-user-email") ?? (typeof userInfo?.email === "string" ? userInfo.email : undefined);
  const userId = Number(userIdRaw);
  if (!Number.isFinite(userId) || !email) {
    return next();
  }

  const roles = (getHeader(req, "x-user-roles") ?? (Array.isArray(userInfo?.roles) ? userInfo.roles.join(",") : ""))
    .split(",")
    .map((role) => role.trim())
    .filter(Boolean);

  req.auth = {
    userId,
    email,
    name: email,
    roles,
    provider: "authentik",
  };

  return next();
}
