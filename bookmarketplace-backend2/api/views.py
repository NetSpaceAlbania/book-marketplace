from django.contrib.auth import authenticate, login, logout
from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework.authentication import SessionAuthentication
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from .models import Book
from .serializers import BookSerializer


class LoginThrottle(AnonRateThrottle):
    scope = "login"


@api_view(["POST", "DELETE"])
@throttle_classes([LoginThrottle])
def session(request):
    # Anonymous session creation also needs the CSRF check.
    SessionAuthentication().enforce_csrf(request)
    if request.method == "DELETE":
        logout(request)
        return Response(status=204)
    if not isinstance(request.data, dict) or not all(
        isinstance(request.data.get(name), str) for name in ("email", "password")
    ):
        return Response(status=400)
    user = authenticate(
        request, email=request.data.get("email"), password=request.data.get("password")
    )
    if not user:
        return Response(
            {"detail": "Kontrollo adresën, fjalëkalimin dhe aktivizimin e llogarisë."},
            status=400,
        )
    login(request, user)
    return Response(status=204)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def bookOverview(request):
    return Response(
        {
            op: f"/api/book-{op}/"
            + ("<id>/" if op in ("detail", "update", "delete") else "")
            for op in ("list", "detail", "create", "update", "delete")
        }
    )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def bookList(request):
    return Response(
        BookSerializer(Book.objects.exclude(owner=None).order_by("-id"), many=True).data
    )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def bookDetail(request, pk):
    return Response(
        BookSerializer(get_object_or_404(Book.objects.exclude(owner=None), pk=pk)).data
    )


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def bookCreate(request):
    serializer = BookSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    serializer.save(owner=request.user)
    return Response(serializer.data, status=201)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
@transaction.atomic
def bookUpdate(request, pk):
    book = get_object_or_404(
        Book.objects.select_for_update(), pk=pk, owner=request.user
    )
    serializer = BookSerializer(book, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data)


@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def bookDelete(request, pk):
    get_object_or_404(Book, pk=pk, owner=request.user).delete()
    return Response(status=204)
