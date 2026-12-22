import json
from django.conf import settings
from django.http import HttpResponse
from django.shortcuts import render
from django.middleware.csrf import get_token
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_safe
from django.utils.html import format_html_join
from api.catalog import CARD_FIELDS, published, initial_catalog
from api.serializers import BookSerializer, card

META = {
    "home": (
        "Tregu i librave",
        "Bli dhe shit libra të përdorur në Shqipëri. Kërko sipas titullit, autorit, qytetit, universitetit dhe çmimit.",
    ),
    "detail": ("Njoftimi", "Shiko çmimin dhe të dhënat e librit."),
    "mylistings": ("Njoftimet e mia", "Shiko, ndrysho ose hiq librat që ke publikuar."),
    "createlistings": (
        "Shit një libër",
        "Shto fotot, çmimin dhe të dhënat e librit që dëshiron të shesësh.",
    ),
    "edit": ("Ndrysho njoftimin", "Përditëso të dhënat e librit tënd."),
    "signin": ("Identifikohu", "Hyr në llogarinë tënde për të menaxhuar njoftimet."),
    "signup": ("Regjistrohu", "Krijo llogarinë tënde për të shitur libra në BMPlace."),
    "resetpassword": (
        "Rikthe fjalëkalimin",
        "Merr një lidhje për të vendosur një fjalëkalim të ri.",
    ),
    "confirm": ("Fjalëkalimi i ri", "Vendos një fjalëkalim të ri për llogarinë tënde."),
    "email": ("Ndrysho adresën", "Konfirmo adresën e re të emailit."),
    "activate": (
        "Aktivizo llogarinë",
        "Konfirmo adresën e emailit për të aktivizuar llogarinë.",
    ),
    "missing": (
        "Faqja nuk u gjet",
        "Ky njoftim ose kjo faqe nuk është më në dispozicion.",
    ),
}


@never_cache
@require_safe
def page(request, screen, pk=None, uid=None, token=None):
    member = request.user.is_authenticated
    data = {"member": member, "csrf": get_token(request)}
    books = published()
    image = "/static/share.png"
    if screen == "home":
        data.update(initial_catalog(books))
    elif screen == "mylistings" and member:
        data["books"] = [
            card(book) for book in books.filter(owner=request.user).only(*CARD_FIELDS)
        ]
    elif screen == "detail" or (screen == "edit" and member):
        if screen == "edit":
            books = books.filter(owner=request.user)
        book = books.filter(pk=pk).first() if pk < 2**31 else None
        if not book:
            screen = "missing"
        else:
            data["book"] = BookSerializer(book).data
            if screen == "detail":
                data["books"] = [
                    card(b) for b in books.exclude(pk=pk).only(*CARD_FIELDS)[:4]
                ]
                image = data["book"]["foto_main"] or image
    if uid:
        data.update(uid=uid, token=token)
    title, description = META[screen]
    if screen == "detail":
        title = " — ".join(filter(None, [book.titulli, book.author]))
        description = f"{title} • {book.cmimi} lekë. {book.description}"[:160]
    public = screen in {"home", "detail"}
    if screen == "home" and request.GET.get("saved") == "1":
        title, description = "Të ruajturat", "Librat që ke ruajtur në këtë pajisje."
        public = False
    canonical = request.build_absolute_uri(
        request.path
        if public
        or screen
        in {"signin", "signup", "resetpassword", "mylistings", "createlistings"}
        else "/"
    )
    data.update(screen=screen, title=title, description=description)
    assets = json.loads((settings.STATICFILES_DIRS[0] / "manifest.json").read_text())[
        "src/index.jsx"
    ]
    response = render(
        request,
        "index.html",
        {
            "page": data,
            "canonical": canonical,
            "image": request.build_absolute_uri(image),
            "public": public,
            "assets": assets,
        },
        status=404 if screen == "missing" else 200,
    )
    response["Referrer-Policy"] = "no-referrer"
    response["Content-Security-Policy"] = (
        "default-src 'self'; img-src 'self' blob:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"
    )
    return response


def robots(request):
    return HttpResponse(
        "User-agent: *\nDisallow: /api/\nDisallow: /auth/\nSitemap: "
        + request.build_absolute_uri("/sitemap.xml")
        + "\n",
        content_type="text/plain",
    )


def sitemap(request):
    paths = [
        "/",
        *(f"/detailedlisting/{pk}" for pk in published().values_list("pk", flat=True)),
    ]
    urls = format_html_join(
        "",
        "<url><loc>{}</loc></url>",
        ((request.build_absolute_uri(p),) for p in paths),
    )
    return HttpResponse(
        f'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{urls}</urlset>',
        content_type="application/xml",
    )
