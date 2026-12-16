import django_filters

from apps.reviews.models import Review


class ReviewFilter(django_filters.FilterSet):
    status = django_filters.ChoiceFilter(choices=Review.Status.choices)
    rating = django_filters.NumberFilter()

    class Meta:
        model = Review
        fields = ("status", "rating")
