from functools import partial
from django.db import transaction
from django.db.models import Q
from django.db.models.signals import post_delete, post_save, pre_save
from django.dispatch import receiver
from .models import Book

PHOTOS = ("foto_main", "foto_1", "foto_2", "foto_3", "foto_4")


def remove_unused(photo):
    references = Q()
    for field in PHOTOS:
        references |= Q(**{field: photo.name})
    if not Book.objects.filter(references).exists():
        photo.storage.delete(photo.name)


@receiver(post_delete, sender=Book)
def after_delete(sender, instance, **kwargs):
    for field in PHOTOS:
        photo = getattr(instance, field)
        if photo:
            transaction.on_commit(partial(remove_unused, photo), robust=True)


@receiver(pre_save, sender=Book)
def before_save(sender, instance, **kwargs):
    instance._replaced_photos = []
    if instance.pk:
        old = Book.objects.filter(pk=instance.pk).first()
        if old:
            for field in PHOTOS:
                photo = getattr(old, field)
                if photo and photo != getattr(instance, field):
                    instance._replaced_photos.append(photo)


@receiver(post_save, sender=Book)
def after_save(sender, instance, **kwargs):
    for photo in instance._replaced_photos:
        transaction.on_commit(partial(remove_unused, photo), robust=True)
