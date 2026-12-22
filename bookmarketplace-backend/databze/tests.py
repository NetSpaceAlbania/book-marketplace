from django.test import TestCase
from django.contrib.auth import get_user_model


class PageTests(TestCase):
    def test_pages_and_signup(self):
        for path in ["/", "/register"]:
            self.assertContains(self.client.get(path), "og:title")
        response = self.client.post(
            "/register",
            dict(
                username="reader",
                password1="Library-245679",
                password2="Library-245679",
            ),
        )
        self.assertRedirects(response, "/?registered=1")
        self.assertTrue(get_user_model().objects.filter(username="reader").exists())
