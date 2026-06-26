"""API + redirect views for the shortener."""
from django.conf import settings
from django.db.models import Count
from django.db.models.functions import TruncDate
from django.shortcuts import get_object_or_404, redirect
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import ClickEvent, ShortLink
from .serializers import CreateShortLinkSerializer, ShortLinkSerializer


def _serializer_context(request):
    return {"short_url_base": settings.SHORT_URL_BASE, "request": request}


class ShortenView(generics.CreateAPIView):
    """POST /api/shorten/ — create a short link (rate limited)."""

    queryset = ShortLink.objects.all()
    serializer_class = CreateShortLinkSerializer
    throttle_scope = "shorten"

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        link = serializer.save()
        out = ShortLinkSerializer(link, context=_serializer_context(request))
        return Response(out.data, status=status.HTTP_201_CREATED)


class LinkListView(generics.ListAPIView):
    """GET /api/links/ — all links annotated with their click count."""

    serializer_class = ShortLinkSerializer

    def get_queryset(self):
        return ShortLink.objects.annotate(click_count=Count("clicks"))

    def get_serializer_context(self):
        return _serializer_context(self.request)


class LinkStatsView(APIView):
    """GET /api/links/<code>/stats/ — analytics for one link."""

    def get(self, request, code):
        link = get_object_or_404(ShortLink, short_code=code)
        clicks = link.clicks.all()

        clicks_by_day = list(
            clicks.annotate(day=TruncDate("timestamp"))
            .values("day")
            .annotate(count=Count("id"))
            .order_by("day")
        )
        top_referrers = list(
            clicks.values("referrer")
            .annotate(count=Count("id"))
            .order_by("-count")[:10]
        )

        return Response(
            {
                "link": ShortLinkSerializer(
                    link, context=_serializer_context(request)
                ).data,
                "total_clicks": clicks.count(),
                "clicks_by_day": [
                    {"day": str(row["day"]), "count": row["count"]}
                    for row in clicks_by_day
                ],
                "top_referrers": [
                    {"referrer": row["referrer"] or "direct", "count": row["count"]}
                    for row in top_referrers
                ],
            }
        )


def redirect_view(request, code):
    """GET /<code>/ — record the click and 302 to the original URL."""
    link = get_object_or_404(ShortLink, short_code=code)
    ClickEvent.objects.create(
        link=link,
        referrer=request.META.get("HTTP_REFERER", "")[:2048],
        user_agent=request.META.get("HTTP_USER_AGENT", "")[:512],
        ip=request.META.get("REMOTE_ADDR"),
    )
    return redirect(link.original_url)
