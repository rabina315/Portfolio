import type { ColorContrastResult } from "../types";

export interface RGB {
  readonly r: number;
  readonly g: number;
  readonly b: number;
}

export class ContrastEngine {
  /**
   * Parses a 3, 4, 6, or 8-character hex string into RGB values.
   */
  public static hexToRgb(hex: string): RGB | null {
    const cleaned = hex.trim().replace(/^#/, "");
    let r = 0;
    let g = 0;
    let b = 0;

    if (cleaned.length === 3 || cleaned.length === 4) {
      const rHex = cleaned[0] ?? "0";
      const gHex = cleaned[1] ?? "0";
      const bHex = cleaned[2] ?? "0";
      r = parseInt(rHex + rHex, 16);
      g = parseInt(gHex + gHex, 16);
      b = parseInt(bHex + bHex, 16);
    } else if (cleaned.length === 6 || cleaned.length === 8) {
      r = parseInt(cleaned.slice(0, 2), 16);
      g = parseInt(cleaned.slice(2, 4), 16);
      b = parseInt(cleaned.slice(4, 6), 16);
    } else {
      return null;
    }

    if (isNaN(r) || isNaN(g) || isNaN(b)) {
      return null;
    }

    return { r, g, b };
  }

  public static rgbToHex(rgb: RGB): string {
    const clamp = (val: number) => Math.max(0, Math.min(255, Math.round(val)));
    const toHex = (c: number) => clamp(c).toString(16).padStart(2, "0");
    return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`;
  }

  /**
   * Calculates WCAG 2.1 relative luminance.
   * L = 0.2126 * R + 0.7152 * G + 0.0722 * B
   */
  public static calculateLuminance(rgb: RGB): number {
    const linearize = (val: number) => {
      const s = val / 255;
      return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };

    const rLin = linearize(rgb.r);
    const gLin = linearize(rgb.g);
    const bLin = linearize(rgb.b);

    return 0.2126 * rLin + 0.7152 * gLin + 0.0722 * bLin;
  }

  /**
   * Calculates contrast ratio between two RGB colors: (L1 + 0.05) / (L2 + 0.05).
   */
  public static calculateRatio(rgb1: RGB, rgb2: RGB): number {
    const lum1 = this.calculateLuminance(rgb1);
    const lum2 = this.calculateLuminance(rgb2);
    const lighter = Math.max(lum1, lum2);
    const darker = Math.min(lum1, lum2);
    const ratio = (lighter + 0.05) / (darker + 0.05);
    return Math.round(ratio * 100) / 100;
  }

  /**
   * Evaluates contrast between two hex colors according to WCAG 2.2 AA and AAA thresholds.
   */
  public static evaluateContrast(
    foregroundHex: string,
    backgroundHex: string
  ): ColorContrastResult {
    const fgRgb = this.hexToRgb(foregroundHex) ?? { r: 0, g: 0, b: 0 };
    const bgRgb = this.hexToRgb(backgroundHex) ?? { r: 255, g: 255, b: 255 };

    const ratio = this.calculateRatio(fgRgb, bgRgb);
    const passesNormalAa = ratio >= 4.5;
    const passesNormalAaa = ratio >= 7.0;
    const passesLargeAa = ratio >= 3.0;
    const passesLargeAaa = ratio >= 4.5;

    let suggestedPassForegroundHex: string | undefined = undefined;

    if (!passesNormalAa) {
      suggestedPassForegroundHex = this.suggestPassingColor(fgRgb, bgRgb, 4.5);
    }

    return {
      foregroundHex,
      backgroundHex,
      contrastRatio: ratio,
      passesNormalAa,
      passesNormalAaa,
      passesLargeAa,
      passesLargeAaa,
      suggestedPassForegroundHex,
    };
  }

  /**
   * Binary searches / steps in lightness towards pure black or pure white
   * to find the closest passing color that achieves targetRatio.
   */
  public static suggestPassingColor(
    fgRgb: RGB,
    bgRgb: RGB,
    targetRatio: number
  ): string {
    const bgLum = this.calculateLuminance(bgRgb);
    // If background is bright, darken foreground; if dark, lighten foreground
    const shouldLighten = bgLum < 0.5;

    let bestRgb = fgRgb;
    const targetRgb = shouldLighten
      ? { r: 255, g: 255, b: 255 }
      : { r: 0, g: 0, b: 0 };

    for (let step = 1; step <= 20; step++) {
      const factor = step / 20;
      const candidate: RGB = {
        r: Math.round(fgRgb.r + (targetRgb.r - fgRgb.r) * factor),
        g: Math.round(fgRgb.g + (targetRgb.g - fgRgb.g) * factor),
        b: Math.round(fgRgb.b + (targetRgb.b - fgRgb.b) * factor),
      };

      const ratio = this.calculateRatio(candidate, bgRgb);
      if (ratio >= targetRatio) {
        bestRgb = candidate;
        break;
      }
    }

    return this.rgbToHex(bestRgb);
  }
}
