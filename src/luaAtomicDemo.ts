import 'dotenv/config';
import Redis from 'ioredis';
import { TOKEN_BUCKET_LUA_SCRIPT } from './tokenBucketLua';

async function tryRequestWithLua(
  redisClient: Redis,
  bucketKey: string,
  maxTokensInBucket: number,
  tokensAddedPerSecond: number,
  currentTimeMs: number
) {
  const result = (await redisClient.eval(
    TOKEN_BUCKET_LUA_SCRIPT,
    1,
    bucketKey,
    maxTokensInBucket,
    tokensAddedPerSecond,
    currentTimeMs
  )) as [number, number];

  const isAllowed = result[0];
  return isAllowed === 1 ? 'ALLOWED' : 'BLOCKED';
}

const runLuaAtomicDemo = async () => {
  const redisConnectionUrl = process.env.REDIS_URL;
  if (!redisConnectionUrl) {
    throw new Error('REDIS_URL not available in .env');
  }

  const redisClient = new Redis(redisConnectionUrl, {
    maxRetriesPerRequest: 3,
  });

  redisClient.on('error', (err) => {
    console.log('Redis Error:', err.message);
  });

  const bucketKey = 'demo:lua:chintu';

  // old bucket making empty to start as a new
  await redisClient.del(bucketKey);

  const maxTokensInBucket = 2;
  const tokensAddedPerSecond = 1;

  // we are passing 5 request parallelly in same exact milisecond
  // we do this, because just because of internet delay extra refill will not happend in between

  const sameRequestTimeMs = Date.now();

  const requestResults = await Promise.all([
    tryRequestWithLua(
      redisClient,
      bucketKey,
      maxTokensInBucket,
      tokensAddedPerSecond,
      sameRequestTimeMs
    ),
    tryRequestWithLua(
      redisClient,
      bucketKey,
      maxTokensInBucket,
      tokensAddedPerSecond,
      sameRequestTimeMs
    ),
    tryRequestWithLua(
      redisClient,
      bucketKey,
      maxTokensInBucket,
      tokensAddedPerSecond,
      sameRequestTimeMs
    ),
    tryRequestWithLua(
      redisClient,
      bucketKey,
      maxTokensInBucket,
      tokensAddedPerSecond,
      sameRequestTimeMs
    ),
    tryRequestWithLua(
      redisClient,
      bucketKey,
      maxTokensInBucket,
      tokensAddedPerSecond,
      sameRequestTimeMs
    ),
  ]);

  console.log('Atomic LUA Results: ', requestResults);

  // what saved in hashfolder , we are checking
  const savedBucketData = await redisClient.hgetall(bucketKey);
  console.log('Bucket folder in Redis:', savedBucketData);

  await redisClient.quit();
};

runLuaAtomicDemo();

/*
| Test | Approach | Tokens / Parallel Requests | Terminal Output | Redis Mein Kya Bacha |
| --- | --- | --- | --- | --- |
| Day 3 (Before — Bug) | Naive GET -> CHECK -> SET | 2 tokens / 3 parallel | `[ 'ALLOWED', 'ALLOWED', 'ALLOWED' ]` | 1 (lost update + 1 extra allow!) |
| Day 4 (After — Fix) | Atomic Redis Lua Script | 2 tokens / 5 parallel | `[ 'ALLOWED', 'ALLOWED', 'BLOCKED', 'BLOCKED', 'BLOCKED' ]` | `tokens: '0'` (bilkul sahi hisaab!) |
*/
