"""API routes for the shortener app (mounted under /api/)."""
from django.urls import path

from . import views

urlpatterns = [
    path("shorten/", views.ShortenView.as_view(), name="shorten"),
    path("links/", views.LinkListView.as_view(), name="link-list"),
    path("links/<str:code>/stats/", views.LinkStatsView.as_view(), name="link-stats"),
]
