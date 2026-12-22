import re
from django.contrib.auth import get_user_model
from django.core import mail
from django.test import TestCase
from .models import Book


class MarketplaceTest(TestCase):
    def setUp(self):
        self.member = get_user_model().objects.create_user(
            "seller@example.test", "Seller", "Password-482914"
        )

    def test_account_flow(self):
        email = "reader@example.test"
        password = "Library-245679"
        response = self.client.post(
            "/auth/users/",
            dict(email=email, name="Reader", password=password, re_password=password),
        )
        self.assertEqual(response.status_code, 201, response.content)
        uid, token = re.search(
            r"/activate#([\w-]+)/([\w-]+)", mail.outbox[-1].body
        ).groups()
        self.assertEqual(
            self.client.post(
                "/auth/users/activation/", dict(uid=uid, token=token)
            ).status_code,
            204,
        )
        self.assertEqual(
            self.client.post(
                "/auth/users/reset_password/", dict(email=email)
            ).status_code,
            204,
        )
        uid, token = re.search(
            r"/resetpassword/confirm#([\w-]+)/([\w-]+)", mail.outbox[-1].body
        ).groups()
        reset = dict(
            uid=uid,
            token=token,
            new_password="Another-359241",
            re_new_password="Another-359241",
        )
        self.assertEqual(
            self.client.post("/auth/users/reset_password_confirm/", reset).status_code,
            204,
        )
        self.assertEqual(
            self.client.post(
                "/api/session/", dict(email=email, password=reset["new_password"])
            ).status_code,
            204,
        )
        self.assertEqual(self.client.delete("/api/session/").status_code, 204)

    def test_password_change_revokes_api_access(self):
        from rest_framework_simplejwt.tokens import RefreshToken

        token = RefreshToken.for_user(self.member).access_token
        headers = {"HTTP_AUTHORIZATION": f"Bearer {token}"}
        self.assertEqual(self.client.get("/api/", **headers).status_code, 200)
        self.member.set_password("Replacement-830215")
        self.member.save(update_fields=["password"])
        self.assertIn(self.client.get("/api/", **headers).status_code, (401, 403))

    def test_publishing(self):
        self.client.force_login(self.member)
        response = self.client.post(
            "/api/book-create/", dict(titulli="Libër", cmimi=200)
        )
        self.assertEqual(response.status_code, 201)
        book = Book.objects.get()
        self.assertEqual(book.owner, self.member)
        self.assertEqual(
            self.client.post(f"/api/book-update/{book.pk}/", dict(cmimi=450)).json()[
                "cmimi"
            ],
            450,
        )
        self.client.logout()
        page = self.client.get(f"/detailedlisting/{book.pk}")
        self.assertContains(page, "<title>Libër · BMPlace</title>")
        self.assertContains(page, 'rel="canonical"')
        self.assertContains(
            self.client.get("/sitemap.xml"), f"/detailedlisting/{book.pk}"
        )
        self.assertEqual(self.client.get("/detailedlisting/9999").status_code, 404)

    def test_metadata(self):
        for path in [
            "signin",
            "signup",
            "resetpassword",
            "mylistings",
            "createlistings",
            "activate",
            "resetpassword/confirm",
            "email/reset/confirm",
            "activate/u/private-link",
            "resetpassword/confirm/u/private-link",
            "email/reset/confirm/u/private-link",
        ]:
            response = self.client.get("/" + path)
            self.assertEqual(response.status_code, 200)
            head = response.content.decode().split("</head>")[0]
            self.assertNotIn("private-link", head)
            for field in [
                "noindex",
                "og:title",
                "og:image",
                "twitter:card",
                "description",
            ]:
                self.assertIn(field, head)

    def test_legacy_records_are_not_published(self):
        book = Book.objects.create(titulli="Arkivi", cmimi=150)
        self.assertNotContains(self.client.get("/"), book.titulli)
        self.assertEqual(
            self.client.get(f"/detailedlisting/{book.pk}").status_code, 404
        )

    def test_listing_ownership(self):
        second = get_user_model().objects.create_user("second@example.test", "Second")
        book = Book.objects.create(titulli="Libër", cmimi=150, owner=self.member)
        self.client.force_login(second)
        self.assertEqual(
            self.client.post(
                f"/api/book-update/{book.pk}/", dict(cmimi=450)
            ).status_code,
            404,
        )
        self.assertEqual(
            self.client.delete(f"/api/book-delete/{book.pk}/").status_code, 404
        )
        book.refresh_from_db()
        self.assertEqual(book.cmimi, 150)

    def test_bounded_catalog(self):
        Book.objects.bulk_create(
            [Book(titulli=f"Çelësi {i}", cmimi=i, owner=self.member) for i in range(52)]
        )
        page = self.client.get("/").context["page"]
        self.assertEqual((len(page["books"]), page["total"]), (16, 52))
        result = self.client.get(
            "/api/catalog/", dict(q="celesi", min=2, sort="asc", offset=16)
        ).json()
        self.assertEqual((len(result["books"]), result["total"]), (16, 50))
        self.assertEqual(result["books"][0]["cmimi"], 18)
        self.assertNotIn("phone", result["books"][0])

    def test_author_search_and_photo_order(self):
        book = Book.objects.create(
            titulli="Vepra",
            author="Çajupi",
            cmimi=400,
            owner=self.member,
            foto_main="a.webp",
            foto_1="b.webp",
        )
        result = self.client.get("/api/catalog/", {"q": "cajupi"}).json()
        self.assertEqual(result["books"][0]["author"], book.author)
        self.assertContains(
            self.client.get(f"/detailedlisting/{book.pk}"), "Vepra — Çajupi"
        )
        self.client.force_login(self.member)
        url = f"/api/book-update/{book.pk}/"
        for invalid in ("0,0", "4", "new", "other.webp"):
            self.assertEqual(
                self.client.post(url, {"photo_order": invalid}).status_code, 400
            )
        self.assertEqual(self.client.post(url, {"photo_order": "1"}).status_code, 200)
        book.refresh_from_db()
        self.assertEqual(book.foto_main.name, "b.webp")
        self.assertFalse(book.foto_1)
        self.assertEqual(self.client.post(url, {"photo_order": ""}).status_code, 200)
        book.refresh_from_db()
        self.assertFalse(book.foto_main)

    def test_cover_encoding(self):
        from django.core.files.uploadedfile import SimpleUploadedFile
        from django.core.exceptions import ValidationError
        from market_media import encode_cover
        import pyvips

        image = pyvips.Image.black(1600, 800, bands=3)
        for ext in [".jpg", ".png", ".webp"]:
            file = SimpleUploadedFile("cover" + ext, image.write_to_buffer(ext))
            cover = encode_cover(file)
            output = pyvips.Image.webpload_buffer(cover.read())
            self.assertEqual((output.width, output.height), (960, 480))
        for content in [
            b"unsupported",
            b"0" * (5242880 + 1),
            pyvips.Image.black(4100, 4100).pngsave_buffer(),
        ]:
            with self.assertRaises(ValidationError):
                encode_cover(SimpleUploadedFile("cover.png", content))
