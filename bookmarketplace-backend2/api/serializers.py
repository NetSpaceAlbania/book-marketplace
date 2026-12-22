from rest_framework import serializers
from market_media import encode_cover
from .models import Book
from .cleanup import PHOTOS


class Cover(serializers.FileField):
    def to_internal_value(self, data):
        return encode_cover(super().to_internal_value(data))


class BookSerializer(serializers.ModelSerializer):
    phone = serializers.RegexField(
        r"^\+?(?=(?:[ ()-]*[0-9]){6,15}[ ()-]*$)[0-9 ()-]{6,24}$",
        required=False,
        allow_blank=True,
    )
    instagram = serializers.RegexField(
        r"^[a-zA-Z0-9._]{1,30}$", required=False, allow_blank=True
    )
    year = serializers.IntegerField(
        min_value=1, max_value=6, required=False, allow_null=True
    )
    cmimi = serializers.IntegerField(min_value=0, max_value=10000000)
    foto_main = Cover(required=False)
    foto_1 = Cover(required=False)
    foto_2 = Cover(required=False)
    foto_3 = Cover(required=False)
    foto_4 = Cover(required=False)

    # Each position references a slot on this listing or a fresh upload.
    # Omitting the order keeps the original partial-update API intact.
    photo_order = serializers.CharField(
        write_only=True, required=False, allow_blank=True, max_length=19
    )

    def validate(self, attrs):
        order = attrs.pop("photo_order", None)
        if order is None:
            return attrs
        slots = order.split(",") if order else []
        invalid = serializers.ValidationError(
            {"photo_order": "Rifresko faqen dhe kontrollo fotot."}
        )
        if len(slots) > len(PHOTOS):
            raise invalid
        used = set()
        for index, field in enumerate(PHOTOS):
            source = slots[index] if index < len(slots) else None
            if source == "new":
                if field not in attrs:
                    raise invalid
                continue
            if field in attrs:
                raise invalid
            if source is None:
                attrs[field] = ""
                continue
            if (
                not self.instance
                or source not in ("0", "1", "2", "3", "4")
                or source in used
            ):
                raise invalid
            existing = getattr(self.instance, PHOTOS[int(source)])
            if not existing:
                raise invalid
            used.add(source)
            attrs[field] = existing.name
        return attrs

    class Meta:
        model = Book
        fields = [
            "id",
            "titulli",
            "author",
            "photo_order",
            "cmimi",
            "description",
            "city",
            "phone",
            "instagram",
            "whatsapp",
            "viber",
            "university",
            "year",
            "data",
            *PHOTOS,
        ]


def card(book):
    return {
        "id": book.pk,
        "titulli": book.titulli,
        "author": book.author,
        "cmimi": book.cmimi,
        "city": book.city,
        "university": book.university,
        "year": book.year,
        "photo": book.foto_main.url if book.foto_main else "",
    }
