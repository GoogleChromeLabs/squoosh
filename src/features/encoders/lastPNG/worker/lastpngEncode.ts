import { EncodeOptions } from '../shared/meta';

// Single SIMD build, no threads: LastPNG's encoder is single-threaded.
async function init() {
  const { default: init, encode } = await import(
    'codecs/lastpng/pkg/squoosh_lastpng'
  );
  await init();
  return encode;
}

let wasmReady: ReturnType<typeof init>;

export default async function encode(
  data: ImageData,
  options: EncodeOptions,
): Promise<ArrayBuffer> {
  if (!wasmReady) wasmReady = init();

  const encode = await wasmReady;
  return encode(
    data.data,
    data.width,
    data.height,
    options.level,
    options.preserveAlpha,
  ).buffer;
}
