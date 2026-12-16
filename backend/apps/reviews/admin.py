from django.contrib import admin

from apps.reviews.models import Review


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ("id", "service", "author", "rating", "status", "created_at")
    list_filter = ("status", "rating", "created_at", "service__category")
    search_fields = ("author__email", "author__name", "service__name", "text", "rejection_reason")
    list_select_related = ("author", "service")
    readonly_fields = ("created_at", "updated_at")
    ordering = ("-created_at",)
