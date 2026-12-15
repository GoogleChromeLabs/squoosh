# LastPNG

- Source: <https://github.com/homm/lastpng>
- Version: v0.6.0 (pinned exactly in Cargo.toml)
- License: MIT

A lossless PNG encoder with its own filtering and DEFLATE implementation. It
ships alongside OxiPNG rather than replacing it. Level 6 (`MaxEffort`) gets
close to OxiPNG level 7 (Zopfli) in size at a fraction of the time, but OxiPNG
level 7 is still slightly smaller overall.

Level 6 picks row filters with a small neural network. Its weights
(`models/rows.f32le` in the crate, about 10KB) are compiled into the wasm.

Needs Rust 1.100 or later (edition 2024, plus recently stabilised slice APIs).
