/**
 * The daily spending cap that will sit in front of live mode. Before a call,
 * the worst case (whole prompt plus max_tokens of output) is reserved; after
 * it, the reservation is replaced by what the API reports. A call that could
 * cross the cap is refused before it is made, so the cap can never be passed,
 * even by calls running at the same time.
 */
export class BudgetGuard {
  private spent = 0;
  private reserved = 0;
  private day: string;

  constructor(readonly capUsd: number, private readonly now: () => Date = () => new Date()) {
    this.day = this.today();
  }

  private today(): string { return this.now().toISOString().slice(0, 10); }

  private roll(): void {
    const d = this.today();
    if (d !== this.day) { this.day = d; this.spent = 0; this.reserved = 0; }
  }

  /** Returns a ticket, or null when the worst case would cross the cap. */
  reserve(worstCaseUsd: number): { settle(actualUsd: number): void; release(): void } | null {
    this.roll();
    if (worstCaseUsd < 0 || this.spent + this.reserved + worstCaseUsd > this.capUsd) return null;
    this.reserved += worstCaseUsd;
    let open = true;
    const close = (): boolean => { if (!open) return false; open = false; this.reserved -= worstCaseUsd; return true; };
    return {
      settle: (actual) => { if (close()) this.spent += Math.min(actual, worstCaseUsd); },
      release: () => { close(); },
    };
  }

  get remaining(): number { this.roll(); return Math.max(0, this.capUsd - this.spent - this.reserved); }
  get spentToday(): number { this.roll(); return this.spent; }
}
