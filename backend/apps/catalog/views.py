from django.db.models import Count, Q
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import generics
from rest_framework.filters import SearchFilter
from rest_framework.permissions import AllowAny

from apps.catalog.filters import ServiceFilter, ServiceOrderingFilter
from apps.catalog.models import Service, ServiceCategory
from apps.catalog.serializers import (
    ServiceCategorySerializer,
    ServiceDetailSerializer,
    ServiceListSerializer,
)


class ServiceCategoryListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = ServiceCategorySerializer
    pagination_class = None

    def get_queryset(self):
        return (
            ServiceCategory.objects.filter(is_active=True)
            .annotate(_services_count=Count("services", filter=Q(services__is_active=True)))
            .order_by("sort_order", "name")
        )


class ServiceListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = ServiceListSerializer
    filterset_class = ServiceFilter
    filter_backends = [
        DjangoFilterBackend,
        SearchFilter,
        ServiceOrderingFilter,
    ]
    search_fields = ("name", "short_description", "full_description")
    ordering = ("-is_popular", "name")

    def get_queryset(self):
        return (
            Service.objects.filter(is_active=True, category__is_active=True)
            .select_related("category")
            .with_rating_stats()
        )


class ServiceDetailView(generics.RetrieveAPIView):
    permission_classes = [AllowAny]
    serializer_class = ServiceDetailSerializer
    lookup_field = "slug"

    def get_queryset(self):
        return (
            Service.objects.filter(is_active=True, category__is_active=True)
            .select_related("category")
            .with_rating_stats()
        )
