from django.urls import path

from apps.reviews.views import (
    ManagerReviewListView,
    ManagerReviewPublishView,
    ManagerReviewRejectView,
    MyReviewListView,
    ReviewCreateView,
    ReviewDetailView,
)

urlpatterns = [
    path("reviews/", ReviewCreateView.as_view(), name="review-create"),
    path("reviews/mine/", MyReviewListView.as_view(), name="review-mine"),
    path("reviews/<int:pk>/", ReviewDetailView.as_view(), name="review-detail"),
    path("manager/reviews/", ManagerReviewListView.as_view(), name="manager-review-list"),
    path("manager/reviews/<int:pk>/publish/", ManagerReviewPublishView.as_view(), name="manager-review-publish"),
    path("manager/reviews/<int:pk>/reject/", ManagerReviewRejectView.as_view(), name="manager-review-reject"),
]
