"""Root URL configuration.

/api/...   -> JSON API (shorten, list, stats)
/<code>/   -> public redirect that records a click
"""
from django.contrib import admin
from django.urls import include, path

from shortener.views import redirect_view

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("shortener.urls")),
    # Keep the redirect last so it doesn't shadow /api/ or /admin/.
    path("<str:code>/", redirect_view, name="redirect"),
]
