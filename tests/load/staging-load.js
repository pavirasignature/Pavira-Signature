/**
 * k6 Load Testing Script — Run ONLY against authorized staging infrastructure.
 *
 * Usage:
 *   k6 run -e STAGING_BASE_URL=https://staging.pavirasignature.in -e PROFILE=100 tests/load/staging-load.js
 *   k6 run -e STAGING_BASE_URL=https://staging.pavirasignature.in -e PROFILE=500 tests/load/staging-load.js
 *   k6 run -e STAGING_BASE_URL=https://staging.pavirasignature.in -e PROFILE=1000 tests/load/staging-load.js
 */

import http from "k6/http";
import { check, sleep } from "k6";

const BASE_URL = __ENV.STAGING_BASE_URL || "http://127.0.0.1:3000";
const PROFILE = Number(__ENV.PROFILE || 100);

// Safety guard: refuse accidental load against live production unless explicitly overridden
if (BASE_URL.includes("pavirasignature.in") && !BASE_URL.includes("staging") && __ENV.ALLOW_PROD !== "YES") {
  throw new Error("Refusing to run k6 load test against production URL without staging target.");
}

export const options = {
  stages: [
    { duration: "30s", target: Math.round(PROFILE * 0.5) },
    { duration: "1m", target: PROFILE },
    { duration: "30s", target: 0 },
  ],
  thresholds: {
    http_req_failed: ["rate<0.01"], // <1% error rate
    http_req_duration: ["p(95)<800"], // p95 under 800ms
  },
};

export default function () {
  const healthRes = http.get(`${BASE_URL}/api/health`);
  check(healthRes, { "health status 200": (r) => r.status === 200 });

  const catRes = http.get(`${BASE_URL}/api/categories`);
  check(catRes, { "categories status 200": (r) => r.status === 200 });

  const prodRes = http.get(`${BASE_URL}/api/products?limit=12`);
  check(prodRes, { "products status 200": (r) => r.status === 200 });

  const trendingRes = http.get(`${BASE_URL}/api/products/trending`);
  check(trendingRes, { "trending status 200": (r) => r.status === 200 });

  sleep(1);
}
