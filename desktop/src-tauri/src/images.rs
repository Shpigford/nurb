//! Attachment conversion on Windows and Linux, where the macOS sips utility is absent.

use image::{DynamicImage, ImageDecoder, ImageFormat, ImageReader, Limits};
use std::io::Cursor;
use std::path::Path;

pub(crate) fn encoded(
    path: &Path,
    name: &str,
    edge: u32,
    transparent: bool,
) -> Result<Vec<u8>, String> {
    let bytes = crate::acp::read_attachment(path, name)?;
    let failed =
        || format!("cannot read {name}: export the photo as JPEG or PNG and attach it again");
    let mut reader = ImageReader::new(Cursor::new(bytes))
        .with_guessed_format()
        .map_err(|_| failed())?;
    let mut limits = Limits::default();
    limits.max_image_width = Some(12_000);
    limits.max_image_height = Some(12_000);
    limits.max_alloc = Some(128 * 1024 * 1024);
    reader.limits(limits);
    let mut decoder = reader.into_decoder().map_err(|_| failed())?;
    let orientation = decoder.orientation().map_err(|_| failed())?;
    let mut photo = DynamicImage::from_decoder(decoder).map_err(|_| failed())?;
    photo.apply_orientation(orientation);
    let photo = photo.thumbnail(edge, edge);
    let (photo, format) = if transparent {
        (photo, ImageFormat::Png)
    } else {
        (DynamicImage::ImageRgb8(photo.to_rgb8()), ImageFormat::Jpeg)
    };
    let mut output = Cursor::new(Vec::new());
    photo.write_to(&mut output, format).map_err(|_| failed())?;
    let output = output.into_inner();
    if output.len() > 10 * 1024 * 1024 {
        return Err(format!("{name} is too large to attach (over 10MB)"));
    }
    Ok(output)
}

#[cfg(test)]
mod tests {
    use super::*;
    use image::{GenericImageView, ImageBuffer, Rgba};

    fn fixture(extension: &str, format: ImageFormat) -> std::path::PathBuf {
        let path =
            std::env::temp_dir().join(format!("nurb-image-{}.{}", uuid::Uuid::new_v4(), extension));
        let photo =
            DynamicImage::ImageRgba8(ImageBuffer::from_pixel(8, 4, Rgba([230, 110, 20, 128])));
        photo.save_with_format(&path, format).unwrap();
        path
    }

    #[test]
    fn thumbnails_preserve_transparency_and_bound_dimensions() {
        let path = fixture("png", ImageFormat::Png);
        let bytes = encoded(&path, "test.png", 4, true).unwrap();
        let photo = image::load_from_memory(&bytes).unwrap();
        assert_eq!(photo.dimensions(), (4, 2));
        assert_eq!(photo.to_rgba8().get_pixel(0, 0)[3], 128);
        std::fs::remove_file(path).unwrap();
    }

    #[test]
    fn tiff_is_converted_to_a_real_jpeg() {
        let path = fixture("tiff", ImageFormat::Tiff);
        let bytes = encoded(&path, "test.tiff", 4, false).unwrap();
        assert_eq!(image::guess_format(&bytes).unwrap(), ImageFormat::Jpeg);
        assert_eq!(
            image::load_from_memory(&bytes).unwrap().dimensions(),
            (4, 2)
        );
        std::fs::remove_file(path).unwrap();
    }

    #[test]
    fn unreadable_images_have_a_recovery_instruction() {
        let path = std::env::temp_dir().join(format!("nurb-image-{}.heic", uuid::Uuid::new_v4()));
        std::fs::write(&path, b"not a photo").unwrap();
        assert!(encoded(&path, "test.heic", 4, false)
            .unwrap_err()
            .contains("JPEG or PNG"));
        std::fs::remove_file(path).unwrap();
    }
}
