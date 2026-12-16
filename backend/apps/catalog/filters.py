from django.db.models import Value
from django.db.models.functions import Coalesce as CoalesceFunc
import django_filters
from rest_framework.filters import OrderingFilter

from apps.catalog.models import Service


class ServiceFilter(django_filters.FilterSet):
    category = django_filters.CharFilter(method="filter_category")
    price_min = django_filters.NumberFilter(field_name="price", lookup_expr="gte")
    price_max = django_filters.NumberFilter(field_name="price", lookup_expr="lte")
    duration = django_filters.CharFilter(method="filter_duration")
    car_class = django_filters.ChoiceFilter(choices=Service.CarClass.choices)
    min_rating = django_filters.NumberFilter(method="filter_min_rating")
    is_popular = django_filters.BooleanFilter()

    class Meta:
        model = Service
        fields = ("category", "price_min", "price_max", "duration", "car_class", "min_rating", "is_popular")

    def filter_category(self, queryset, name, value):
        raw_values = self.data.getlist("category") if hasattr(self.data, "getlist") else [value]
        slugs = []
        for item in raw_values:
            for part in str(item).split(","):
                cleaned = part.strip()
                if cleaned:
                    slugs.append(cleaned)
        if not slugs:
            return queryset
        return queryset.filter(category__slug__in=slugs)

    def filter_duration(self, queryset, name, value):
        if value == "short":
            return queryset.filter(duration_minutes__lte=30)
        if value == "medium":
            return queryset.filter(duration_minutes__gt=30, duration_minutes__lte=60)
        if value == "long":
            return queryset.filter(duration_minutes__gt=60)
        return queryset

    def filter_min_rating(self, queryset, name, value):
        if value is None or value <= 0:
            return queryset
        return queryset.filter(_average_rating__gte=value)


class ServiceOrderingFilter(OrderingFilter):
    ORDERING_ALIASES = {
        "popular": "is_popular",
        "-popular": "-is_popular",
        "rating": "_rating_sort",
        "-rating": "-_rating_sort",
        "duration": "duration_minutes",
        "-duration": "-duration_minutes",
        "price": "price",
        "-price": "-price",
        "duration_minutes": "duration_minutes",
        "-duration_minutes": "-duration_minutes",
        "is_popular": "is_popular",
        "-is_popular": "-is_popular",
    }

    def get_ordering(self, request, queryset, view):
        params = request.query_params.get(self.ordering_param)
        if not params:
            return self.get_default_ordering(view)
        fields = []
        for param in params.split(","):
            mapped = self.ORDERING_ALIASES.get(param.strip())
            if mapped:
                fields.append(mapped)
        return fields or self.get_default_ordering(view)

    def filter_queryset(self, request, queryset, view):
        queryset = queryset.annotate(_rating_sort=CoalesceFunc("_average_rating", Value(0.0)))
        ordering = self.get_ordering(request, queryset, view)
        if ordering:
            return queryset.order_by(*ordering, "id")
        return queryset
