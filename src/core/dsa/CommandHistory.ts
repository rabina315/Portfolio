/**
 * Bounded shell-style command history with an Up/Down cursor.
 *
 * Storage is a list of at most `maxSize` entries. The cursor sits *after*
 * the newest command (`null`) until `prev()` (Up) walks backward or
 * `next()` (Down) walks forward. `push` always appends and resets the cursor.
 */
export class CommandHistory {
  private readonly entries: string[] = [];
  private cursor: number | null = null;

  constructor(private readonly maxSize: number = 64) {
    if (maxSize < 1) {
      throw new Error("CommandHistory maxSize must be at least 1.");
    }
  }

  /**
   * Append `cmd` and jump the cursor to the fresh blank line.
   * Empty strings are ignored. Duplicate consecutive commands are skipped.
   */
  push(cmd: string): void {
    const trimmed = cmd.trim();
    if (trimmed.length === 0) {
      this.resetCursor();
      return;
    }

    const last = this.entries[this.entries.length - 1];
    if (last !== trimmed) {
      this.entries.push(trimmed);
      if (this.entries.length > this.maxSize) {
        this.entries.shift();
      }
    }

    this.resetCursor();
  }

  /** Up arrow: older command, or `null` if history is empty. */
  prev(): string | null {
    if (this.entries.length === 0) {
      return null;
    }

    if (this.cursor === null) {
      this.cursor = this.entries.length - 1;
    } else if (this.cursor > 0) {
      this.cursor -= 1;
    }

    return this.entries[this.cursor] ?? null;
  }

  /**
   * Down arrow: newer command.
   * Returns `null` when the cursor walks past the newest entry (blank line).
   */
  next(): string | null {
    if (this.cursor === null || this.entries.length === 0) {
      return null;
    }

    if (this.cursor >= this.entries.length - 1) {
      this.resetCursor();
      return null;
    }

    this.cursor += 1;
    return this.entries[this.cursor] ?? null;
  }

  /** Park the cursor after the newest entry (standard after execute / Esc). */
  resetCursor(): void {
    this.cursor = null;
  }

  size(): number {
    return this.entries.length;
  }
}
