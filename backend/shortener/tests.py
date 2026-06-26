"""Core-path tests: code generation/uniqueness, redirect + click recording, stats."""
from django.test import TestCase
from django.urls import reverse

from .models import ClickEvent, ShortLink, generate_code


class ModelTests(TestCase):
    def test_code_is_generated_on_save(self):
        link = ShortLink.objects.create(original_url="https://example.com")
        self.assertTrue(link.short_code)
        self.assertEqual(len(link.short_code), 6)

    def test_codes_are_unique(self):
        codes = {generate_code() for _ in range(500)}
        # Astronomically unlikely to collide; sanity check on entropy.
        self.assertGreater(len(codes), 490)


class ApiTests(TestCase):
    def test_shorten_creates_link(self):
        resp = self.client.post(
            "/api/shorten/",
            data={"original_url": "https://example.com"},
            content_type="application/json",
        )
        self.assertEqual(resp.status_code, 201)
        self.assertIn("short_code", resp.json())
        self.assertTrue(resp.json()["short_url"].endswith(resp.json()["short_code"]))

    def test_redirect_records_click(self):
        link = ShortLink.objects.create(original_url="https://example.com")
        resp = self.client.get(f"/{link.short_code}/", HTTP_REFERER="https://t.co")
        self.assertEqual(resp.status_code, 302)
        self.assertEqual(resp.headers["Location"], "https://example.com")
        self.assertEqual(ClickEvent.objects.filter(link=link).count(), 1)
        self.assertEqual(ClickEvent.objects.get(link=link).referrer, "https://t.co")

    def test_stats_endpoint(self):
        link = ShortLink.objects.create(original_url="https://example.com")
        self.client.get(f"/{link.short_code}/")
        self.client.get(f"/{link.short_code}/")
        resp = self.client.get(f"/api/links/{link.short_code}/stats/")
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.json()["total_clicks"], 2)
