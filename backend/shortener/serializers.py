"""DRF serializers for the shortener API."""
from rest_framework import serializers

from .models import ShortLink


class ShortLinkSerializer(serializers.ModelSerializer):
    """Read serializer: includes the full short URL and click count."""

    short_url = serializers.SerializerMethodField()
    click_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = ShortLink
        fields = [
            "id",
            "original_url",
            "short_code",
            "short_url",
            "title",
            "click_count",
            "created_at",
        ]
        read_only_fields = ["short_code", "created_at"]

    def get_short_url(self, obj: ShortLink) -> str:
        base = self.context.get("short_url_base", "").rstrip("/")
        return f"{base}/{obj.short_code}"


class CreateShortLinkSerializer(serializers.ModelSerializer):
    """Write serializer for POST /api/shorten/."""

    class Meta:
        model = ShortLink
        fields = ["original_url", "title"]
