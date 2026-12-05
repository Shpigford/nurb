//! Photos on Linux, where there is no sips: the `image` crate reads the common
//! formats in process, and ImageMagick, when installed, covers HEIC and AVIF.

use std::path::Path;

pub(crate) fn resized(path: &Path, longest: u32, format: &str, quality: u8) -> Option<Vec<u8>> {
    in_process(path, longest, format, quality).or_else(|| magick(path, longest, format, quality))
}

fn in_process(path: &Path, longest: u32, format: &str, quality: u8) -> Option<Vec<u8>> {
    use image::ImageDecoder;
    let mut decoder = image::ImageReader::open(path).ok()?.with_guessed_format().ok()?.into_decoder().ok()?;
    // A phone photo stands upright only through its EXIF tag, which sips reads too.
    let orientation = decoder.orientation().unwrap_or(image::metadata::Orientation::NoTransforms);
    let mut picture = image::DynamicImage::from_decoder(decoder).ok()?;
    picture.apply_orientation(orientation);
    let picture = if picture.width().max(picture.height()) > longest {
        picture.resize(longest, longest, image::imageops::FilterType::Triangle)
    } else {
        picture
    };
    let mut out = std::io::Cursor::new(Vec::new());
    if format == "png" {
        picture.write_to(&mut out, image::ImageFormat::Png).ok()?;
    } else {
        let rgb = picture.to_rgb8();
        image::codecs::jpeg::JpegEncoder::new_with_quality(&mut out, quality)
            .encode_image(&rgb)
            .ok()?;
    }
    Some(out.into_inner())
}

/// ImageMagick 7 is `magick`; Debian and Ubuntu still ship 6, as `convert`.
fn magick(path: &Path, longest: u32, format: &str, quality: u8) -> Option<Vec<u8>> {
    ["magick", "convert"].into_iter().find_map(|tool| {
        let made = std::process::Command::new(tool)
            .arg(path)
            .args(["-auto-orient", "-resize", &format!("{longest}x{longest}>")])
            .args(["-quality", &quality.to_string()])
            .arg(format!("{format}:-"))
            .stdin(std::process::Stdio::null())
            .stderr(std::process::Stdio::null())
            .output()
            .ok()?;
        (made.status.success() && !made.stdout.is_empty()).then_some(made.stdout)
    })
}
