#!/bin/bash

set -e

# Single build of squoosh-lastpng, with wasm SIMD and no threads.
#
# LastPNG has hand-written SIMD only for x86 (SSE4.1/AVX2) and aarch64 (NEON).
# Everything else, wasm32 included, falls back to scalar Rust. So +simd128 here
# only enables LLVM auto-vectorisation; it doesn't switch on a dedicated path
# the way it does for fast_image_resize in codecs/resize.
#
# The encoder is single-threaded by design, so like resize this stays on stable
# Rust: no -Z build-std, no shared memory, no worker pool.
rm -rf pkg

RUSTFLAGS="-C target-feature=+simd128" \
  wasm-pack build -t web . -- --locked

rm pkg/.gitignore
