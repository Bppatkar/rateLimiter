/* 
Revision Card
Atomicity: Multi-step kaam ko kundi laga kar ek single packet mein poora karna — beech mein koi aur request na ghus sake.
Lua Script: Redis ke andar chalne wali chhoti recipe parchi jo read -> refill -> check -> write ko atomically aur 1 single round-trip mein karti hai.
Redis Hash (HMGET / HSET): Ek customer ki balti (tokens + lastRefillTime) ko ek hi 2-pocket folder mein rakhna.
TTL (EXPIRE / PEXPIRE): Inactive users ki purani buckets ko auto-delete karke Redis RAM bachana.
*/

export const TOKEN_BUCKET_LUA_SCRIPT = `
local bucketKey = KEYS[1]
local maxTokensInBucket = tonumber(ARGV[1])
local tokensAddedPerSecond = tonumber(ARGV[2])
local currentTimeMs = tonumber(ARGV[3])

local bucketData = redis.call("HMGET", bucketKey, "tokens", "lastRefillTimeMs")
local currLeftTokenInBucket = tonumber(bucketData[1])
local lastRefillTimeMs = tonumber(bucketData[2])

if currLeftTokenInBucket == nil or lastRefillTimeMs == nil then
 currLeftTokenInBucket = maxTokensInBucket
 lastRefillTimeMs = currentTimeMs
end

local secondsPassed = math.max(0, (currentTimeMs - lastRefillTimeMs)/1000)
local newTokensEarned = secondsPassed * tokensAddedPerSecond

currLeftTokenInBucket = math.min(maxTokensInBucket, currLeftTokenInBucket + newTokensEarned)

local isAllowed = 0
if currLeftTokenInBucket >=1 then
  currLeftTokenInBucket = currLeftTokenInBucket -1
  isAllowed =1
end

redis.call("HSET", bucketKey, "tokens", tostring(currLeftTokenInBucket), "lastRefillTimeMs", tostring(currentTimeMs))

local fullRefillSeconds = math.ceil(maxTokensInBucket / tokensAddedPerSecond)
local bucketTtlSeconds = math.max(10, fullRefillSeconds * 2)
redis.call("EXPIRE", bucketKey, bucketTtlSeconds)

return { isAllowed, math.floor(currLeftTokenInBucket) }
`;
