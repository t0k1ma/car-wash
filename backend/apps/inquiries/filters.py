import django_filters

from apps.inquiries.models import Inquiry


class InquiryFilter(django_filters.FilterSet):
    status = django_filters.ChoiceFilter(choices=Inquiry.Status.choices)
    inquiry_type = django_filters.ChoiceFilter(choices=Inquiry.InquiryType.choices)
    assigned_to = django_filters.CharFilter(method="filter_assigned_to")
    date_from = django_filters.DateFilter(field_name="created_at", lookup_expr="date__gte")
    date_to = django_filters.DateFilter(field_name="created_at", lookup_expr="date__lte")

    class Meta:
        model = Inquiry
        fields = ("status", "inquiry_type", "assigned_to", "date_from", "date_to")

    def filter_assigned_to(self, queryset, name, value):
        if value == "unassigned":
            return queryset.filter(assigned_to__isnull=True)
        if value == "me" and self.request and self.request.user.is_authenticated:
            return queryset.filter(assigned_to=self.request.user)
        if str(value).isdigit():
            return queryset.filter(assigned_to_id=int(value))
        return queryset
