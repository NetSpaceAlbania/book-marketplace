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

    class Meta:
        model = Book
        fields = [
            "id",
            "titulli",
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
        "cmimi": book.cmimi,
        "city": book.city,
        "university": book.university,
        "year": book.year,
        "photo": book.foto_main.url if book.foto_main else "",
    }
