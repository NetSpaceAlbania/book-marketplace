from django import forms
from django.contrib import admin
from market_media import encode_cover
from .models import Libri


class BookForm(forms.ModelForm):
    class Meta:
        model = Libri
        fields = "__all__"

    def clean_foto(self):
        photo = self.cleaned_data["foto"]
        return encode_cover(photo) if "foto" in self.files else photo


@admin.register(Libri)
class BookAdmin(admin.ModelAdmin):
    form = BookForm
