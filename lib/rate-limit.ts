import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { headers } from "next/headers";

function createRedisClient() {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) {
    return null;
  }

  return new Redis({ url, token });
}

const redis = createRedisClient();

function createRateLimiter(config: { limiter: any; prefix: string }) {
  if (!redis) {
    return {
      limit: async () => ({ success: true, remaining: 999, reset: Date.now() + 60000 }),
    };
  }

  return new Ratelimit({
    redis,
    limiter: config.limiter,
    analytics: true,
    prefix: config.prefix,
  });
}

export const loginRateLimiter = createRateLimiter({
  limiter: Ratelimit.slidingWindow(5, "1 m"),
  prefix: "ratelimit:login",
});

export const adminActionRateLimiter = createRateLimiter({
  limiter: Ratelimit.slidingWindow(30, "1 m"),
  prefix: "ratelimit:admin-action",
});

export const apiCheckAdminRateLimiter = createRateLimiter({
  limiter: Ratelimit.slidingWindow(20, "1 m"),
  prefix: "ratelimit:check-admin",
});

export async function rateLimit(
  limiter: any,
  identifier: string
): Promise<{ success: boolean; remaining: number; reset: number }> {
  const result = await limiter.limit(identifier);
  return {
    success: result.success,
    remaining: result.remaining,
    reset: result.reset,
  };
}

export function getClientIdentifier(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded ? forwarded.split(",")[0].trim() : "unknown";
  return ip;
}

export async function getAdminActionIdentifier(): Promise<string> {
  const headersList = await headers();
  const forwarded = headersList.get("x-forwarded-for");
  const ip = forwarded ? forwarded.split(",")[0].trim() : "unknown";
  return `admin:${ip}`;
}