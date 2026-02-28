import type { Response } from "express";

export function sendOk<T>(res: Response, data: T, meta?: Record<string, unknown>) {
  const requestId = res.getHeader("x-request-id");
  const responseMeta = meta ?? {};
  if (typeof requestId === "string" && !("requestId" in responseMeta)) {
    responseMeta.requestId = requestId;
  }
  res.json({ data, ...(Object.keys(responseMeta).length > 0 ? { meta: responseMeta } : {}) });
}

export function sendError(
  res: Response,
  status: number,
  code: string,
  message: string,
  details?: unknown,
) {
  const requestId = res.getHeader("x-request-id");
  res.status(status).json({
    error: {
      code,
      message,
      ...(details ? { details } : {}),
      ...(typeof requestId === "string" ? { requestId } : {}),
    },
  });
}
