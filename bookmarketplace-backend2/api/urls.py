from django.urls import path
from . import views
from .catalog import catalog

urlpatterns = [
    path("catalog/", catalog),
    path("session/", views.session),
    path("", views.bookOverview, name="api-overview"),
    path("book-list/", views.bookList, name="book-list"),
    path("book-detail/<int:pk>/", views.bookDetail, name="book-detail"),
    path("book-create/", views.bookCreate, name="book-create"),
    path("book-update/<int:pk>/", views.bookUpdate, name="book-update"),
    path("book-delete/<int:pk>/", views.bookDelete, name="book-delete"),
]
