"""Shared book cover processing for the two Django projects."""

from uuid import uuid4
from django.core.exceptions import ValidationError
from django.core.files.base import ContentFile
import pyvips

ERROR = "Zgjidh një foto JPG, PNG ose WebP deri në 5 MB dhe 16 MP."


def encode_cover(upload):
    if not upload or upload.size > 5 * 1024 * 1024:
        raise ValidationError(ERROR)
    data = upload.read()
    # Select an explicit decoder before parsing any user data.
    if data.startswith(b"\xff\xd8\xff"):
        load = pyvips.Image.jpegload_buffer
    elif data.startswith(b"\x89PNG\r\n\x1a\n"):
        load = pyvips.Image.pngload_buffer
    elif data.startswith(b"RIFF") and data[8:12] == b"WEBP":
        load = pyvips.Image.webpload_buffer
    else:
        raise ValidationError(ERROR)
    try:
        image = load(data, access="sequential", fail_on="error")
        if (
            image.width * image.height > 16_000_000
            or image.width > 16383
            or image.height > 16383
        ):
            raise ValidationError(ERROR)
        reduced = image.autorot().thumbnail_image(960, height=1200, size="down")
        result = reduced.webpsave_buffer(Q=82, keep="none")
        return ContentFile(result, name=f"{uuid4().hex}.webp")
    except pyvips.Error as error:
        raise ValidationError(ERROR) from error
