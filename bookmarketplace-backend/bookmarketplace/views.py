from django.contrib.auth.forms import UserCreationForm
from django.shortcuts import redirect, render
from databze.models import Libri


def homepage(request):
    query = request.GET.get("q", "").strip()[:100]
    books = Libri.objects.filter(titulli__icontains=query).order_by("-data")[:60]
    return render(
        request,
        "main.html",
        {
            "title": "Katalogu i librave",
            "description": "Kërko libra në katalogun e BMPlace.",
            "books": books,
            "query": query,
        },
    )


def register(request):
    form = UserCreationForm(request.POST if request.method == "POST" else None)
    if request.method == "POST" and form.is_valid():
        form.save()
        return redirect("/?registered=1")
    return render(
        request,
        "signup.html",
        {
            "title": "Krijo llogari",
            "description": "Regjistrohu në katalogun e BMPlace.",
            "form": form,
        },
    )
