from django.urls import path

from apps.catalog.views import (
    ServiceCategoryListView,
    ServiceDetailView,
    ServiceListView,
)
from apps.reviews.views import ServiceReviewListView

urlpatterns = [
    path("categories/", ServiceCategoryListView.as_view(), name="category-list"),
    path("services/", ServiceListView.as_view(), name="service-list"),
    path("services/<slug:slug>/", ServiceDetailView.as_view(), name="service-detail"),
    path("services/<slug:slug>/reviews/", ServiceReviewListView.as_view(), name="service-reviews"),
]
