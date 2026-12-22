from django.db.models import Q, Value
from django.db.models.functions import Lower, Replace
from django.http import JsonResponse
from django.views.decorators.http import require_safe
from .models import Book
from .serializers import card


PAGE_SIZE = 16
CARD_FIELDS = (
    "id",
    "titulli",
    "author",
    "cmimi",
    "city",
    "university",
    "year",
    "foto_main",
)


def published():
    # Old records have no recorded publisher or consent for public display.
    return Book.objects.exclude(owner=None).order_by("-id")


def summaries(books, offset=0):
    return [
        card(book) for book in books.only(*CARD_FIELDS)[offset : offset + PAGE_SIZE]
    ]


def initial_catalog(books):
    total = books.count()
    payload = {"total": total, "books": summaries(books)}
    if total > PAGE_SIZE:
        payload["choices"] = {
            field: list(books.order_by(field).values_list(field, flat=True).distinct())
            for field in ("city", "university", "year")
        }
    return payload


def matching(books, params):
    query = params.get("q", "").strip()[:100]
    if query:
        # SQLite's lower() only handles ASCII. Fold Albanian diacritics explicitly.
        def folded(field):
            value = Lower(field)
            for char, replacement in zip("ëËçÇ", "eecc"):
                value = Replace(value, Value(char), Value(replacement))
            return value

        query = query.lower().translate(str.maketrans("ëç", "ec"))
        books = books.alias(
            search_title=folded("titulli"), search_author=folded("author")
        ).filter(Q(search_title__contains=query) | Q(search_author__contains=query))
    for field in ("city", "university"):
        if params.get(field):
            books = books.filter(**{field: params[field]})
    for key, lookup in [("min", "cmimi__gte"), ("max", "cmimi__lte"), ("year", "year")]:
        if params.get(key):
            if (
                not params[key].isascii()
                or not params[key].isdigit()
                or len(params[key]) > 9
            ):
                return books.none()
            books = books.filter(**{lookup: int(params[key])})
    if "ids" in params:
        ids = [
            int(i)
            for i in params["ids"].split(",")
            if i.isascii() and i.isdigit() and len(i) <= 10
        ]
        books = books.filter(pk__in=ids[:250])
    sort = params.get("sort")
    if sort in ("asc", "desc"):
        books = books.order_by("cmimi" if sort == "asc" else "-cmimi", "-id")
    return books


@require_safe
def catalog(request):
    raw = request.GET.get("offset", "0")
    if not raw.isascii() or not raw.isdigit() or len(raw) > 9:
        return JsonResponse({"error": "Invalid offset"}, status=400)
    books = matching(published(), request.GET)
    return JsonResponse({"total": books.count(), "books": summaries(books, int(raw))})
