const explicitApiBase = import.meta.env.VITE_API_BASE_URL;

function resolveApiBaseUrl() {
  if (explicitApiBase) return explicitApiBase;
  if (typeof window === "undefined") return "";

  // When opening Vite directly (5173), still route API traffic through APISIX.
  if (window.location.port === "5173") {
    return "http://localhost:9080";
  }

  // When opening through APISIX (9080), keep same-origin requests.
  return "";
}

export const API_BASE_URL = resolveApiBaseUrl();
