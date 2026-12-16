from django.contrib import admin

from apps.catalog.models import Service, ServiceCategory
from apps.reviews.models import Review


class ServiceInline(admin.TabularInline):
    model = Service
    extra = 0
    fields = ("name", "slug", "price", "duration_minutes", "car_class", "is_active", "is_popular")
    show_change_link = True


class ReviewInline(admin.TabularInline):
    model = Review
    extra = 0
    fields = ("author", "rating", "status", "text", "created_at")
    readonly_fields = ("created_at",)
    show_change_link = True


@admin.register(ServiceCategory)
class ServiceCategoryAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "slug", "icon", "sort_order", "is_active")
    list_filter = ("is_active",)
    search_fields = ("name", "slug", "description")
    prepopulated_fields = {"slug": ("name",)}
    ordering = ("sort_order", "name")
    inlines = [ServiceInline]


@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "name",
        "category",
        "price",
        "duration_minutes",
        "car_class",
        "is_active",
        "is_popular",
        "average_rating_display",
        "reviews_count_display",
    )
    list_filter = ("category", "car_class", "is_active", "is_popular", "created_at")
    search_fields = ("name", "slug", "short_description", "full_description")
    prepopulated_fields = {"slug": ("name",)}
    list_select_related = ("category",)
    readonly_fields = ("created_at", "updated_at")
    inlines = [ReviewInline]

    def get_queryset(self, request):
        return super().get_queryset(request).with_rating_stats()

    @admin.display(description="Средний рейтинг")
    def average_rating_display(self, obj):
        return obj.average_rating

    @admin.display(description="Отзывов")
    def reviews_count_display(self, obj):
        return obj.reviews_count
