import { TokenBucket } from './tokenBucket';

describe('TokenBucket', () => {
  // Test 1: Check karna ki full balti jitni requests allow kare aur uske baad block kare
  test('allows 3 requests and blocks the 4th', () => {
    const maxTokensInBucket = 3,
      tokensAddedPerSecond = 1;

    // Ek nayi 3-token wali balti banayi (shuru mein isme 3 tokens bhare hain)
    const threeTimeReq = new TokenBucket(
      maxTokensInBucket,
      tokensAddedPerSecond
    );

    // Lagataar 3 requests -> expect(asliResult).toBe(humaraAndaza)
    expect(threeTimeReq.allowRequest()).toBe(true); // 3 -> 2 bache (Allow)
    expect(threeTimeReq.allowRequest()).toBe(true); // 2 -> 1 bacha (Allow)
    expect(threeTimeReq.allowRequest()).toBe(true); // 1 -> 0 bache (Allow)

    // 4th request par balti khaali hai -> block honi chahiye
    expect(threeTimeReq.allowRequest()).toBe(false); // 0 tokens (Block)
  });

  // Test 2: Check karna ki time beetne par sahi token wapas refill hota hai
  test('refill 1 token after 1 second', () => {
    jest.useFakeTimers(); // Asli ghadi side rakh kar Jest ki fake ghadi (remote) on ki

    const maxTokensInBucket = 2,
      tokensAddedPerSecond = 1;

    // Is test ke liye alag 2-token wali balti banayi
    const allowOnlyTwo = new TokenBucket(
      maxTokensInBucket,
      tokensAddedPerSecond
    );

    // Pehle dono tokens kharch karke balti khaali kar li
    expect(allowOnlyTwo.allowRequest()).toBe(true); // 2 -> 1 bacha
    expect(allowOnlyTwo.allowRequest()).toBe(true); // 1 -> 0 bache
    expect(allowOnlyTwo.allowRequest()).toBe(false); // Khaali -> Block

    // Remote se ghadi seedha 1000 ms (1 second) aage badhayi (bina asli wait kiye)
    jest.advanceTimersByTime(1000);

    // 1 sec * 1 token/sec = 1 naya token aaya hoga -> sirf 1 allow, phir block
    expect(allowOnlyTwo.allowRequest()).toBe(true); // 1 -> 0 bache (Allow)
    expect(allowOnlyTwo.allowRequest()).toBe(false); // 0 tokens (Block)

    jest.useRealTimers(); // Test khatam -> wapas asli ghadi on kar di
  });

  // Test 3 (Edge Case): Bahut der gayab rehne par bhi tokens max capacity se upar na jayein
  test('caps tokens at maxTokensInBucket', () => {
    jest.useFakeTimers(); // Fake ghadi on

    const maxTokensInBucket = 2,
      tokensAddedPerSecond = 1;

    // Is test mein humne chhoti 2-token wali balti li (agar 5 lete to 5 par rukti!)
    const checkMaxTokenInBucket = new TokenBucket(
      maxTokensInBucket,
      tokensAddedPerSecond
    );

    // Pehle dono tokens kharch karke balti 0 par le aaye
    expect(checkMaxTokenInBucket.allowRequest()).toBe(true); // 2 -> 1
    expect(checkMaxTokenInBucket.allowRequest()).toBe(true); // 1 -> 0

    // Ghadi 10000 ms (10 seconds) aage badhayi -> 10 tokens banne chahiye the
    jest.advanceTimersByTime(10000);

    // Par Math.min(2, 0 + 10) ki wajah se balti apni max capacity (2) par hi ruk jayegi
    expect(checkMaxTokenInBucket.allowRequest()).toBe(true); // 2 -> 1
    expect(checkMaxTokenInBucket.allowRequest()).toBe(true); // 1 -> 0

    expect(checkMaxTokenInBucket.allowRequest()).toBe(false); // 3rd block — 2 se zyada jama nahi hue!

    jest.useRealTimers(); // Wapas asli ghadi on
  });
});
