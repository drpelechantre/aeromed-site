
import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";

export async function checkContactRateLimit(ip: string) {
  const redis = Redis.fromEnv();

  const shortTermLimit = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(3, "15 m"),
    analytics: false,
    prefix: "aeromed:contact:short",
  });

  const dailyLimit = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, "1 d"),
    analytics: false,
    prefix: "aeromed:contact:daily",
  });

  const shortResult = await shortTermLimit.limit(ip);

  if (!shortResult.success) {
    return {
      success: false,
      reset: shortResult.reset,
      message:
        "Trop de tentatives. Veuillez réessayer dans quelques minutes.",
    };
  }

  const dailyResult = await dailyLimit.limit(ip);

  if (!dailyResult.success) {
    return {
      success: false,
      reset: dailyResult.reset,
      message:
        "La limite quotidienne de messages est atteinte. Veuillez réessayer ultérieurement.",
    };
  }

  return {
    success: true,
  };
}