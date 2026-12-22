from django.conf import settings
from django.db import models


class Book(models.Model):
    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, on_delete=models.CASCADE
    )
    titulli = models.CharField(max_length=100)
    author = models.CharField(max_length=100, blank=True)
    cmimi = models.PositiveIntegerField()
    description = models.CharField(max_length=1000, blank=True)
    city = models.CharField(max_length=60, blank=True)
    university = models.CharField(max_length=100, blank=True)
    year = models.PositiveSmallIntegerField(null=True, blank=True)
    phone = models.CharField(max_length=25, blank=True)
    instagram = models.CharField(max_length=30, blank=True)
    whatsapp = models.BooleanField(default=False)
    viber = models.BooleanField(default=False)
    foto_main = models.FileField(default="", upload_to="photos/%Y/%m/%d/", blank=True)
    foto_1 = models.FileField(blank=True, upload_to="photos/%Y/%m/%d/")
    foto_2 = models.FileField(blank=True, upload_to="photos/%Y/%m/%d/")
    foto_3 = models.FileField(blank=True, upload_to="photos/%Y/%m/%d/")
    foto_4 = models.FileField(blank=True, upload_to="photos/%Y/%m/%d/")
    data = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.titulli
