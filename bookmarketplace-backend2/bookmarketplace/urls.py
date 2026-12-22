from django.conf import settings
from django.conf.urls.static import static
from django.urls import include, path, re_path
from . import pages

urlpatterns = [
    path("auth/", include("djoser.urls")),
    path("auth/", include("djoser.urls.jwt")),
    path("api/", include("api.urls")),
    path("robots.txt", pages.robots),
    path("sitemap.xml", pages.sitemap),
    path("", pages.page, {"screen": "home"}),
    path("detailedlisting/<int:pk>", pages.page, {"screen": "detail"}),
    path("createlistings/<int:pk>", pages.page, {"screen": "edit"}),
    path(
        "resetpassword/confirm/<slug:uid>/<slug:token>",
        pages.page,
        {"screen": "confirm"},
    ),
    path(
        "password/reset/confirm/<slug:uid>/<slug:token>",
        pages.page,
        {"screen": "confirm"},
    ),
    path("activate", pages.page, {"screen": "activate"}),
    path("resetpassword/confirm", pages.page, {"screen": "confirm"}),
    path("email/reset/confirm", pages.page, {"screen": "email"}),
    path("activate/<slug:uid>/<slug:token>", pages.page, {"screen": "activate"}),
    path(
        "email/reset/confirm/<slug:uid>/<slug:token>", pages.page, {"screen": "email"}
    ),
    *[
        path(screen, pages.page, {"screen": screen})
        for screen in [
            "signin",
            "signup",
            "resetpassword",
            "mylistings",
            "createlistings",
        ]
    ],
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
urlpatterns += [
    re_path(r"^(?!api/|auth/|static/|media/).*", pages.page, {"screen": "missing"})
]
