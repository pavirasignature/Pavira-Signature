const Redis = require("ioredis");

/**
 * Dual-Driver Redis & Memory Cache Utility
 * Priority:
 *   1) Upstash Redis REST API (UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN) — ideal for Vercel serverless
 *   2) Standard TCP / TLS Redis (REDIS_URL / REDIS_TLS_URL / REDIS_HOST) via ioredis
 *   3) Automatic bounded in-memory Map fallback when no Redis instance is configured or reachable
 */

const memoryCache = new Map();
const MAX_MEMORY_ENTRIES = 500;

const restUrl = (process.env.UPSTASH_REDIS_REST_URL || "").replace(/\/$/, "");
const restToken = process.env.UPSTASH_REDIS_REST_TOKEN || "";
const isUpstashRest = Boolean(restUrl && restToken && /^https?:\/\//i.test(restUrl));

const tcpRedisUrl =
  process.env.REDIS_TLS_URL ||
  process.env.REDIS_URL ||
  (process.env.REDIS_HOST
    ? `redis://${process.env.REDIS_PASSWORD ? `:${encodeURIComponent(process.env.REDIS_PASSWORD)}@` : ""}${process.env.REDIS_HOST}:${process.env.REDIS_PORT || 6379}`
    : "");

let redisClient = null;
let isRedisConnected = false;

if (!isUpstashRest && tcpRedisUrl && /^rediss?:\/\//i.test(tcpRedisUrl)) {
  try {
    redisClient = new Redis(tcpRedisUrl, {
      maxRetriesPerRequest: 1,
      connectTimeout: 3000,
      enableReadyCheck: true,
      retryStrategy(times) {
        if (times > 2) return null;
        return Math.min(times * 100, 1500);
      },
    });

    redisClient.on("ready", () => {
      console.log("Redis connected successfully");
      isRedisConnected = true;
    });

    redisClient.on("close", () => {
      isRedisConnected = false;
    });

    redisClient.on("end", () => {
      isRedisConnected = false;
    });

    redisClient.on("error", () => {
      console.warn("Redis connection error, falling back to in-memory cache");
      isRedisConnected = false;
    });
  } catch (error) {
    console.warn("Could not initialize Redis:", error.message);
  }
} else if (!isUpstashRest) {
  console.log("No REDIS_URL or UPSTASH_REDIS_REST_URL provided. Using in-memory cache fallback.");
}

async function upstashCommand(commandArray) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2500);
  try {
    const res = await fetch(restUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${restToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(commandArray),
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`Upstash REST HTTP ${res.status}`);
    }
    const payload = await res.json();
    if (payload.error) {
      throw new Error(payload.error);
    }
    return payload.result;
  } finally {
    clearTimeout(timeout);
  }
}

function setMemory(key, data, ttlSeconds) {
  if (memoryCache.size >= MAX_MEMORY_ENTRIES) {
    const oldestKey = memoryCache.keys().next().value;
    if (oldestKey) memoryCache.delete(oldestKey);
  }
  memoryCache.set(key, {
    data,
    expiry: Date.now() + ttlSeconds * 1000,
  });
}

function getMemory(key) {
  const cached = memoryCache.get(key);
  if (cached && cached.expiry > Date.now()) {
    return cached.data;
  }
  if (cached) {
    memoryCache.delete(key);
  }
  return null;
}

const getCache = async (key) => {
  if (isUpstashRest) {
    try {
      const raw = await upstashCommand(["GET", key]);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      console.warn("Upstash get error, falling back to memory:", e.message);
    }
  } else if (isRedisConnected && redisClient) {
    try {
      const data = await redisClient.get(key);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      console.warn("Redis get error, falling back to memory:", e.message);
    }
  }
  return getMemory(key);
};

const setCache = async (key, data, ttlSeconds = 300) => {
  const serialized = JSON.stringify(data);
  setMemory(key, data, ttlSeconds);

  if (isUpstashRest) {
    try {
      await upstashCommand(["SET", key, serialized, "EX", ttlSeconds]);
      return true;
    } catch (e) {
      console.warn("Upstash set error:", e.message);
    }
  } else if (isRedisConnected && redisClient) {
    try {
      await redisClient.setex(key, ttlSeconds, serialized);
      return true;
    } catch (e) {
      console.warn("Redis set error:", e.message);
    }
  }
  return true;
};

const delCache = async (key) => {
  memoryCache.delete(key);
  if (isUpstashRest) {
    try {
      await upstashCommand(["DEL", key]);
    } catch (_) {}
  } else if (isRedisConnected && redisClient) {
    try {
      await redisClient.del(key);
    } catch (_) {}
  }
};

const clearCache = async (pattern = "*") => {
  if (isUpstashRest) {
    try {
      if (pattern === "*") {
        await upstashCommand(["FLUSHDB"]);
      } else {
        let cursor = "0";
        do {
          const res = await upstashCommand(["SCAN", cursor, "MATCH", pattern, "COUNT", 100]);
          cursor = Array.isArray(res) ? String(res[0]) : "0";
          const keys = Array.isArray(res) && Array.isArray(res[1]) ? res[1] : [];
          if (keys.length > 0) {
            await upstashCommand(["DEL", ...keys]);
          }
        } while (cursor !== "0");
      }
    } catch (e) {
      console.warn("Upstash clear error:", e.message);
    }
  } else if (isRedisConnected && redisClient) {
    try {
      if (pattern === "*") {
        await redisClient.flushdb();
      } else {
        let cursor = "0";
        do {
          const [nextCursor, keys] = await redisClient.scan(cursor, "MATCH", pattern, "COUNT", 100);
          cursor = nextCursor;
          if (keys && keys.length > 0) {
            await redisClient.del(...keys);
          }
        } while (cursor !== "0");
      }
    } catch (e) {
      console.warn("Redis clear error:", e.message);
    }
  }

  if (pattern === "*") {
    memoryCache.clear();
  } else {
    const prefix = pattern.replace(/\*/g, "");
    for (const key of memoryCache.keys()) {
      if (key.includes(prefix)) {
        memoryCache.delete(key);
      }
    }
  }
};

const getOrSetCache = async (key, ttlSeconds, fetcher) => {
  const cached = await getCache(key);
  if (cached !== null && cached !== undefined) {
    return { data: cached, cacheHit: true };
  }
  const fresh = await fetcher();
  if (fresh !== null && fresh !== undefined) {
    await setCache(key, fresh, ttlSeconds);
  }
  return { data: fresh, cacheHit: false };
};

const getCacheStatus = () => ({
  provider: isUpstashRest ? "upstash-rest" : redisClient ? "redis" : "memory",
  configured: Boolean(isUpstashRest || redisClient),
  connected: isUpstashRest ? true : isRedisConnected,
  memoryEntries: memoryCache.size,
});

const pingCache = async () => {
  const start = Date.now();
  if (isUpstashRest) {
    try {
      const pong = await upstashCommand(["PING"]);
      return {
        provider: "upstash-rest",
        connected: pong === "PONG",
        latencyMs: Date.now() - start,
      };
    } catch (err) {
      return {
        provider: "upstash-rest",
        connected: false,
        latencyMs: Date.now() - start,
        fallback: "memory",
      };
    }
  }
  if (redisClient && isRedisConnected) {
    try {
      const pong = await redisClient.ping();
      return {
        provider: "redis",
        connected: pong === "PONG",
        latencyMs: Date.now() - start,
      };
    } catch (_) {
      return {
        provider: "redis",
        connected: false,
        latencyMs: Date.now() - start,
        fallback: "memory",
      };
    }
  }
  return {
    provider: "memory",
    connected: true,
    latencyMs: 0,
    memoryEntries: memoryCache.size,
  };
};

module.exports = {
  getCache,
  setCache,
  delCache,
  clearCache,
  getOrSetCache,
  getCacheStatus,
  pingCache,
};
