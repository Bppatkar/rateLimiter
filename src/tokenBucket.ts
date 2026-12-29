// TokenBucket class = har customer ki apni "token wali balti" ka blueprint

export class TokenBucket {
  private maxTokensInBucket: number; // Balti ki max capacity (jaise 3 ya 5 tokens)
  private tokensAddedPerSecond: number; // Har 1 second mein kitne naye tokens milenge (refill speed)
  private currLeftTokenInBucket: number; // Abhi is waqt balti mein kitne tokens bache hain
  private lastRefillTimeMs: number; // Last time baar refill kab hua (milliseconds mein) writting on slip

  // Scene 1: Nayi balti bante waqt (sirf 1 baar shuru mein) ye setup chalta hai
  constructor(maxTokensInBucket: number, tokensAddedPerSecond: number) {
    this.maxTokensInBucket = maxTokensInBucket;
    this.tokensAddedPerSecond = tokensAddedPerSecond;
    this.currLeftTokenInBucket = maxTokensInBucket; // Shuru mein balti FULL rakhte hain (taaki chhota burst allow ho)
    this.lastRefillTimeMs = Date.now(); // Abhi ka time slip par note kar liya (Lazy Refill start)
  }

  // Scene 2: Ye sirf naye tokens ADD karta hai (remove kabhi nahi karta)
  
  private refillBucket(): void {
    const currentTimeMs = Date.now(); 

    // 1000 ms = 1 sec 
    const secondAlreadyPassed = (currentTimeMs - this.lastRefillTimeMs) / 1000;

    // Utne seconds mein kitne naye tokens kamaye (e.g., 3 sec * 1 token/sec = 3 tokens)
    const newtokensEarned = secondAlreadyPassed * this.tokensAddedPerSecond;

    // Math.min = overflow guard!
    // Agar max 5 ho aur (0 + 10 = 10) ban jayein, to Math.min(5, 10) sirf 5 hi rakhega
    this.currLeftTokenInBucket = Math.min(
      this.maxTokensInBucket,
      this.currLeftTokenInBucket + newtokensEarned
    );

    // Slip par naya time update karo — warna agli baar purana gap dobara free mein add ho jayega
    this.lastRefillTimeMs = currentTimeMs;
  }


  // ': boolean' = values return hogi
  public allowRequest(): boolean {
    // Request check karne se pehle beete hue time ke naye tokens balti mein jod lo
    this.refillBucket();

    // Kya balti mein kam se kam 1 poora token hai?
    if (this.currLeftTokenInBucket >= 1) {
      this.currLeftTokenInBucket -= 1; // 1 token REMOVE karo (customer ko chai mil gayi)
      return true; // Request ALLOW
    }
    return false; // Balti khaali (< 1 token), kuch remove nahi kiya -> Request BLOCK
  }
}
