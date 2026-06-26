"""Data models for the URL shortener.

ShortLink stores one shortened URL; ClickEvent records every redirect so we can
build analytics (clicks over time, top referrers).
"""
import secrets
import string

from django.db import models

# Base62 alphabet keeps codes short and URL-safe.
_ALPHABET = string.ascii_letters + string.digits
_CODE_LENGTH = 6


def generate_code(length: int = _CODE_LENGTH) -> str:
    """Return a random base62 string of the given length."""
    return "".join(secrets.choice(_ALPHABET) for _ in range(length))


class ShortLink(models.Model):
    original_url = models.URLField(max_length=2048)
    # Unique + indexed: lookups on redirect are the hot read path.
    short_code = models.CharField(max_length=12, unique=True, db_index=True)
    title = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def save(self, *args, **kwargs):
        # Generate a collision-free code on first save.
        if not self.short_code:
            code = generate_code()
            while ShortLink.objects.filter(short_code=code).exists():
                code = generate_code()
            self.short_code = code
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f"{self.short_code} -> {self.original_url}"


class ClickEvent(models.Model):
    link = models.ForeignKey(
        ShortLink, related_name="clicks", on_delete=models.CASCADE
    )
    timestamp = models.DateTimeField(auto_now_add=True, db_index=True)
    referrer = models.CharField(max_length=2048, blank=True)
    user_agent = models.CharField(max_length=512, blank=True)
    ip = models.GenericIPAddressField(null=True, blank=True)

    class Meta:
        ordering = ["-timestamp"]

    def __str__(self) -> str:
        return f"click on {self.link.short_code} @ {self.timestamp:%Y-%m-%d %H:%M}"
