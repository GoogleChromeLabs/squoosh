export interface EncodeOptions {
  /**
   * LastPNG's own presets, 1 (Ultrafast) to 6 (MaxEffort). 6 picks each row's
   * filter with a small neural network instead of trial-compressing every
   * filter, which is how it gets close to OxiPNG + Zopfli in a fraction of the
   * time.
   */
  level: number;
  /**
   * Keep the colour channels of fully-transparent pixels. Off (the default)
   * lets LastPNG rewrite them to whatever compresses best, which is invisible
   * when composited normally, but destructive.
   */
  preserveAlpha: boolean;
}

export const label = 'PNG (LastPNG)';
export const mimeType = 'image/png';
export const extension = 'png';

export const defaultOptions: EncodeOptions = {
  // Unlike OxiPNG, the top level is the sensible default: it's still faster
  // than OxiPNG level 6, and level 5 does notably worse on some screenshots.
  level: 6,
  preserveAlpha: false,
};
