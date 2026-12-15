import { EncodeOptions } from '../shared/meta';

async function init() {
  const { default: initWasm, encode } = await import(
    'codecs/lastpng/pkg/squoosh_lastpng'
  );
  await initWasm();
  return encode;
}

let wasmReady: ReturnType<typeof init>;

export default async function encode(
  data: ImageData,
  options: EncodeOptions,
): Promise<ArrayBuffer> {
  if (!wasmReady) wasmReady = init();
  const encode = await wasmReady;
  return encode(data.data, data.width, data.height, options.level).buffer;
}
