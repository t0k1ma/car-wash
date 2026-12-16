from django.db.models import Count
from drf_spectacular.utils import extend_schema_field
from rest_framework import serializers

from apps.catalog.models import Service, ServiceCategory
from apps.reviews.models import Review


class ServiceCategorySerializer(serializers.ModelSerializer):
    services_count = serializers.IntegerField(source="_services_count", read_only=True, default=0)

    class Meta:
        model = ServiceCategory
        fields = ("id", "name", "slug", "description", "icon", "sort_order", "services_count")


class ServiceListSerializer(serializers.ModelSerializer):
    category = ServiceCategorySerializer(read_only=True)
    car_class_display = serializers.CharField(source="get_car_class_display", read_only=True)
    average_rating = serializers.FloatField(read_only=True)
    reviews_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Service
        fields = (
            "id",
            "category",
            "name",
            "slug",
            "short_description",
            "price",
            "duration_minutes",
            "car_class",
            "car_class_display",
            "image",
            "is_popular",
            "average_rating",
            "reviews_count",
            "created_at",
        )


class ServiceDetailSerializer(ServiceListSerializer):
    rating_distribution = serializers.SerializerMethodField()
    similar_services = serializers.SerializerMethodField()

    class Meta(ServiceListSerializer.Meta):
        fields = ServiceListSerializer.Meta.fields + (
            "full_description",
            "included_items",
            "updated_at",
            "rating_distribution",
            "similar_services",
        )

    @extend_schema_field(serializers.DictField(child=serializers.IntegerField()))
    def get_rating_distribution(self, obj):
        counts = (
            Review.objects.filter(service=obj, status=Review.Status.PUBLISHED)
            .values("rating")
            .annotate(total=Count("id"))
        )
        dist = {str(star): 0 for star in range(5, 0, -1)}
        for row in counts:
            dist[str(row["rating"])] = row["total"]
        return dist

    @extend_schema_field(ServiceListSerializer(many=True))
    def get_similar_services(self, obj):
        qs = (
            Service.objects.filter(
                category=obj.category,
                is_active=True,
                category__is_active=True,
            )
            .exclude(pk=obj.pk)
            .select_related("category")
            .with_rating_stats()
            .order_by("-is_popular", "name")[:3]
        )
        return ServiceListSerializer(qs, many=True, context=self.context).data
