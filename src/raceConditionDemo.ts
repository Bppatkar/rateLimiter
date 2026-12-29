import 'dotenv/config';
import Redis from 'ioredis';

const redisConnection = process.env.REDIS_URL;

if (!redisConnection) throw new Error('REDIS URL not available');

const runRaceConditionDemo = async () => {
  console.log(
    'Starts with rediss:// ?',
    redisConnection.startsWith('rediss://')
  );
  const redisClient = new Redis(redisConnection, { maxRetriesPerRequest: 3 });

  redisClient.on('error', (err) => {
    console.log('error', err);
  });

  const reply = await redisClient.ping();
  console.log('Redis Reply', reply);

  const tryRequestWithoutLock = async (
    redisClient: Redis,
    bucketKey: string
  ) => {
    const currentTokensInBucket = await redisClient.get(bucketKey);
    const currentTokensCount = Number(currentTokensInBucket);

    if (currentTokensCount >= 1) {
      await redisClient.set(bucketKey, currentTokensCount - 1);
      return 'ALLOWED';
    }
    return 'BLOCKED';
  };

  await redisClient.set('demo:check', 2);
  const requestResults = await Promise.all([
    tryRequestWithoutLock(redisClient, 'demo:check'),
    tryRequestWithoutLock(redisClient, 'demo:check'),
    tryRequestWithoutLock(redisClient, 'demo:check'),
  ]);
  console.log('Resulting Arr', requestResults);
  const remainingTokens = await redisClient.get('demo:check');
  console.log('Tokens left in Redis:', remainingTokens);

  await redisClient.quit();
};

runRaceConditionDemo();
