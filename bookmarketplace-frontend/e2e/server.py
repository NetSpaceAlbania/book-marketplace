"""Run the browser fixture with a disposable database and local-only email."""

import os
from pathlib import Path
import secrets
import sys
from tempfile import TemporaryDirectory

legacy = "--legacy" in sys.argv
project = "bookmarketplace-backend" if legacy else "bookmarketplace-backend2"
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / project))

with TemporaryDirectory(prefix="market-test-") as temp:
    os.environ.update(
        DJANGO_SETTINGS_MODULE="bookmarketplace.settings",
        DJANGO_SECRET_KEY=secrets.token_urlsafe(48),
        DJANGO_DEBUG="1",
        DJANGO_ALLOWED_HOSTS="127.0.0.1",
        DB_PATH=str(Path(temp) / "db.sqlite3"),
        MEDIA_ROOT=str(Path(temp) / "media"),
    )
    import django
    from django.core.management import call_command

    django.setup()
    call_command("migrate", verbosity=0)
    if not legacy:
        from accounts.models import UserAccount
        from api.models import Book

        seller = UserAccount.objects.create_user(
            "reader@example.test", "Lexuesi", "LocalBooks!2438"
        )
        for i, title in enumerate(
            [
                "Gjenerali i ushtrisë së vdekur",
                "Viti i mbrapshtë",
                "I huaji",
                "Kështjella",
                "Lulet e verës",
                "Këngë të pakënduara",
                "Komedia hyjnore",
                "Ura me tri harqe",
                "Vargjet e lira",
                "Matematika",
                "Atlasi i botës",
                "Këngët e Milosaos",
                "Gjuha shqipe",
                "Historia e artit",
                "Tregime të moçme shqiptare",
                "Njeriu me top",
                "Historia e Shqipërisë",
                "Kronikë në gur",
                "Analizë matematike",
                "Pallati i ëndrrave",
                "Lahuta e Malcís",
                "Prilli i thyer",
                "Lumi i vdekur",
                "Mësime fizike",
            ]
        ):
            Book.objects.create(
                titulli=title,
                author={
                    17: "Ismail Kadare",
                    19: "Ismail Kadare",
                    20: "Gjergj Fishta",
                    21: "Ismail Kadare",
                    22: "Jakov Xoxa",
                }.get(i, ""),
                owner=seller,
                cmimi=350 + i * 100,
                description="Libër i përdorur, në gjendje të mirë.",
                phone="+355000000000",
                city=["Tiranë", "Durrës", "Vlorë"][i % 3],
            )
    port = 8185 if legacy else 8184
    call_command("runserver", f"127.0.0.1:{port}", use_reloader=False)
