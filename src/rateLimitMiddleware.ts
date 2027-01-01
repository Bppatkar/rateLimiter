import { Request, Response, NextFunction } from 'express';
import { sharedRedisClient } from './redisClient';
import { TOKEN_BUCKET_LUA_SCRIPT } from './tokenBucketLua';

export const rateLimitMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const apiKeyFromHeader = req.header('x-api-key')?.trim();

  let bucketKey: string;
  let maxTokensInBucket: number;
  let tokensAddedPerSecond: number;

  if (apiKeyFromHeader) {
    bucketKey = `ratelimit:key:${apiKeyFromHeader}`;
    maxTokensInBucket = 10;
    tokensAddedPerSecond = 2;
  } else {
    bucketKey = `ratelimit:ip:${req.ip || 'unknown'}`;
    maxTokensInBucket = 5;
    tokensAddedPerSecond = 1;
  }

  const currentTimeMs = Date.now();

  const [isEntryAllowed, remainingEntries] = (await sharedRedisClient.eval(
    TOKEN_BUCKET_LUA_SCRIPT,
    1,
    bucketKey,
    maxTokensInBucket,
    tokensAddedPerSecond,
    currentTimeMs
  )) as [number, number];

  res.setHeader('X-RateLimit-Limit', maxTokensInBucket.toString());
  res.setHeader('X-RateLimit-Remaining', remainingEntries.toString());

  if (isEntryAllowed === 1) {
    next();
    return;
  }

  const retryAfterSeconds = Math.ceil(1 / tokensAddedPerSecond);
  res.setHeader('Retry-After', retryAfterSeconds.toString());
  res.status(429).json({ error: 'Too many requests. Please try again later.' });
};
