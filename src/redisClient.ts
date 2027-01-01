import 'dotenv/config';
import Redis from 'ioredis';

const redisConnectionUrl = process.env.REDIS_URL;
if (!redisConnectionUrl) throw new Error('Redis URL is not available');

export const sharedRedisClient = new Redis(redisConnectionUrl, {
  maxRetriesPerRequest: 3,
});

sharedRedisClient.on('ready', () => {
  console.log('Shared Redis Connection is ready');
});

sharedRedisClient.on('error', (error) => {
  console.log('Redis Connection Error:', error.message);
});
