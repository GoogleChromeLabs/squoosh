use lastpng::{BitDepth, ColorType, Encoder, EncoderOptions, Level, PixelFormat, PixelLayout};
use wasm_bindgen::prelude::*;
use wasm_bindgen::Clamped;

#[wasm_bindgen]
pub fn encode(
    data: Clamped<Vec<u8>>,
    width: u32,
    height: u32,
    level: u8,
    preserve_alpha: bool,
) -> Vec<u8> {
    let level = match level {
        1 => Level::Ultrafast,
        2 => Level::Fast,
        3 => Level::Balance,
        4 => Level::High,
        5 => Level::Extra,
        6 => Level::MaxEffort,
        _ => wasm_bindgen::throw_str("level must be 1-6"),
    };
    let options = EncoderOptions {
        level,
        // LastPNG still picks palette / grey / bit depth freely. This only
        // forces it to keep the input's colour space, which matters only when
        // an ICC profile is embedded, and Squoosh doesn't embed one.
        preserve_color_space: false,
        // Like oxipng's optimize_alpha (inverted): when false, LastPNG may
        // rewrite the colour channels of fully transparent pixels to whatever
        // compresses best.
        exact: preserve_alpha,
    };
    let format = PixelFormat::new(ColorType::Rgba, BitDepth::Eight, PixelLayout::Packed);
    let encoder = Encoder::from_buffer(width, height, format, &data.0, options).unwrap_throw();
    let mut output = Vec::new();
    encoder.write_png(&mut output).unwrap_throw();
    output
}
