export interface EncodeOptions {
  level: number;
}

export const label = 'LastPNG';
export const mimeType = 'image/png';
export const extension = 'png';

export const defaultOptions: EncodeOptions = {
  level: 5,
};
