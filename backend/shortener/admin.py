from django.contrib import admin

from .models import ClickEvent, ShortLink


@admin.register(ShortLink)
class ShortLinkAdmin(admin.ModelAdmin):
    list_display = ("short_code", "original_url", "title", "created_at")
    search_fields = ("short_code", "original_url", "title")


@admin.register(ClickEvent)
class ClickEventAdmin(admin.ModelAdmin):
    list_display = ("link", "timestamp", "referrer", "ip")
    list_filter = ("timestamp",)
