export class BlinkDetector {
  private consecutiveClosed = 0;
  private blinkCount = 0;
  private isClosed = false;

  constructor(
    private readonly earClosedThreshold: number,
    private readonly requiredFrames: number,
    private readonly earOpenThreshold: number = earClosedThreshold,
  ) {}

  update(ear: number): boolean {
    if (!this.isClosed && ear < this.earClosedThreshold) {
      this.isClosed = true;
      this.consecutiveClosed = 1;
    } else if (this.isClosed) {
      if (ear < this.earClosedThreshold) {
        this.consecutiveClosed++;
      } else if (ear >= this.earOpenThreshold) {
        if (this.consecutiveClosed >= this.requiredFrames) {
          this.blinkCount++;
        }
        this.isClosed = false;
        this.consecutiveClosed = 0;
      }
    }
    return this.isClosed && this.consecutiveClosed >= this.requiredFrames;
  }

  get blinkRate(): number {
    return this.blinkCount;
  }

  reset(): void {
    this.consecutiveClosed = 0;
    this.blinkCount = 0;
    this.isClosed = false;
  }
}
