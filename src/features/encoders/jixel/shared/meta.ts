/**
 * What the encoder is fed. As with the libjxl encoder, 'transcode' recompresses
 * an untouched source JPEG's DCT coefficients rather than encoding pixels - see
 * `transcodeSourceFor` in client/lazy-app/Compress.
 */
export type Mode = 'lossy' | 'lossless' | 'transcode';

/**
 * Which arm codes a lossy image: VarDCT (block DCT), Modular (a quantized
 * Squeeze pyramid, which tends to win on smooth and gradient-heavy content),
 * or 'auto' to encode both and keep the smaller. 'auto' only takes effect at
 * effort 6 and above; below that it's VarDCT.
 */
export type LossyModular = 'off' | 'auto' | 'force';

/** The colour space lossy frames are coded in. */
export type CodingTransform = 'xyb' | 'ycbcr' | 'rgb';

/**
 * The order lossy VarDCT tiles are stored in, which is the order a progressive
 * decoder fills them in. The pixels are the same either way.
 */
export type GroupOrder = 'scanline' | 'center' | 'diagonals';

/** The perceptual metric whose preferences settle lossy encoding decisions. */
export type Arbiter = 'ssimulacra2' | 'cvvdp';

export interface EncodeOptions {
  mode: Mode;
  /** 0-100, lossy only. */
  quality: number;
  /**
   * 0-100 quality for the alpha channel, or -1 to match `quality`. 100 is
   * lossless. Lossy only.
   */
  qualityAlpha: number;
  /** 1-7: jixel's speeds, from UltraFast to ExtraSlow. */
  effort: number;
  /**
   * Lossy: progressive VarDCT, in `progressivePasses` passes. Lossless: the
   * Squeeze transform, a low-res preview refining to the exact image.
   */
  progressive: boolean;
  /** 2-4, lossy progressive only. */
  progressivePasses: number;
  /** Code repeated content (text, icons, tiles) once via the patch dictionary. */
  patches: boolean;
  /** Experimental: code thin lines as splines. Lossy VarDCT in XYB, effort 6+. */
  splines: boolean;
  /**
   * Experimental: code isolated bright or dark spots (stars, specks) as dots.
   * Lossy VarDCT in XYB, effort 6+. Each dot has to pay for itself, so most
   * images come out unchanged.
   */
  dots: boolean;
  lossyModular: LossyModular;
  codingTransform: CodingTransform;
  /**
   * Choose VarDCT transforms by the image's own coefficient statistics. Lossy,
   * effort 5+.
   */
  learnedRate: boolean;
  /**
   * Keep the colour of fully transparent pixels. Off, jixel replaces it with a
   * smooth fill of the neighbouring visible colours, which can halve the file
   * when there's hidden detail. Lossy only.
   */
  preserveTransparentData: boolean;
  /** 0-2, lossless only. Trades size for decode speed. */
  decodingSpeed: number;
  /**
   * Lossless only: how far each colour sample may move, in code values. 0 is
   * exact. Alpha stays exact either way.
   */
  nearLossless: number;
  /**
   * Experimental: code edge detail as pairs of splines. Lossy VarDCT in XYB,
   * effort 6+, single pass, without progressive DC, and below quality 90.
   */
  edgeSplines: boolean;
  /**
   * Code the DC as its own squeezed frame, so a decoder can show previews from
   * 1:256 up to 1:8 before any detail arrives. Lossy VarDCT in XYB, and jixel
   * ignores it for images with alpha.
   */
  progressiveDC: boolean;
  /**
   * 1-8: how many previews the progressive DC frame gives, each half the size
   * of the next, down to 8x8. 8 is every level any image this size has.
   */
  progressiveDCLevels: number;
  /** Lossy VarDCT only. */
  groupOrder: GroupOrder;
  /**
   * Lossy only. Retunes the encoder at every effort; at effort 7 it's also the
   * metric of the closed loop, which makes ColorVideoVDP several times slower.
   */
  arbiter: Arbiter;
  /**
   * Store enough to rebuild the original JPEG byte for byte. Transcode only.
   * Exif and XMP are carried over either way.
   */
  storeJpegMetadata: boolean;
}

export const label = 'JPEG XL (jixel)';
export const mimeType = 'image/jxl';
export const extension = 'jxl';
export const defaultOptions: EncodeOptions = {
  mode: 'lossy',
  quality: 75,
  qualityAlpha: -1,
  // Fast, jixel's own default.
  effort: 3,
  progressive: false,
  progressivePasses: 2,
  patches: true,
  splines: false,
  dots: false,
  lossyModular: 'off',
  codingTransform: 'xyb',
  learnedRate: true,
  preserveTransparentData: false,
  decodingSpeed: 0,
  nearLossless: 0,
  edgeSplines: false,
  progressiveDC: false,
  progressiveDCLevels: 8,
  groupOrder: 'scanline',
  arbiter: 'ssimulacra2',
  storeJpegMetadata: true,
};
