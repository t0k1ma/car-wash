from django.shortcuts import get_object_or_404
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import generics, status
from rest_framework.filters import OrderingFilter, SearchFilter
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.catalog.models import Service
from apps.reviews.filters import ReviewFilter
from apps.reviews.models import Review
from apps.reviews.permissions import IsClient, IsManager, IsOwner
from apps.reviews.serializers import (
    ManagerReviewSerializer,
    MyReviewSerializer,
    ReviewCreateSerializer,
    ReviewRejectSerializer,
    ReviewUpdateSerializer,
    ServiceReviewSerializer,
)


class ServiceReviewPagination(PageNumberPagination):
    page_size = 5
    page_size_query_param = "page_size"
    max_page_size = 50


class ServiceReviewListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = ServiceReviewSerializer
    pagination_class = ServiceReviewPagination
    filter_backends = [OrderingFilter]
    ordering_fields = ("created_at", "rating")
    ordering = ("-created_at",)

    def get_queryset(self):
        service = get_object_or_404(
            Service,
            slug=self.kwargs["slug"],
            is_active=True,
            category__is_active=True,
        )
        return (
            Review.objects.filter(service=service, status=Review.Status.PUBLISHED)
            .select_related("author")
        )


class ReviewCreateView(generics.CreateAPIView):
    permission_classes = [IsClient]
    serializer_class = ReviewCreateSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        review = serializer.save()
        return Response(
            MyReviewSerializer(review).data,
            status=status.HTTP_201_CREATED,
        )


class MyReviewListView(generics.ListAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = MyReviewSerializer
    pagination_class = None

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return Review.objects.none()
        return (
            Review.objects.filter(author=self.request.user)
            .select_related("service", "service__category")
            .order_by("-created_at")
        )


class ReviewDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsAuthenticated, IsOwner]
    queryset = Review.objects.select_related("author", "service", "service__category")

    def get_serializer_class(self):
        if self.request.method in ("PATCH", "PUT"):
            return ReviewUpdateSerializer
        return MyReviewSerializer

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop("partial", False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        review = serializer.save()
        return Response(MyReviewSerializer(review).data, status=status.HTTP_200_OK)


class ManagerReviewListView(generics.ListAPIView):
    permission_classes = [IsManager]
    serializer_class = ManagerReviewSerializer
    filterset_class = ReviewFilter
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    search_fields = ("author__name", "author__email", "service__name", "text")
    ordering_fields = ("created_at", "rating")
    ordering = ("-created_at",)

    def get_queryset(self):
        return Review.objects.select_related("author", "service", "service__category")


class ManagerReviewPublishView(APIView):
    permission_classes = [IsManager]
    serializer_class = ManagerReviewSerializer

    def post(self, request, pk):
        review = get_object_or_404(
            Review.objects.select_related("author", "service", "service__category"),
            pk=pk,
        )
        review.status = Review.Status.PUBLISHED
        review.rejection_reason = ""
        review.save(update_fields=["status", "rejection_reason", "updated_at"])
        return Response(ManagerReviewSerializer(review).data, status=status.HTTP_200_OK)


class ManagerReviewRejectView(APIView):
    permission_classes = [IsManager]
    serializer_class = ReviewRejectSerializer

    def post(self, request, pk):
        review = get_object_or_404(
            Review.objects.select_related("author", "service", "service__category"),
            pk=pk,
        )
        serializer = ReviewRejectSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        review.status = Review.Status.REJECTED
        review.rejection_reason = serializer.validated_data["rejection_reason"]
        review.save(update_fields=["status", "rejection_reason", "updated_at"])
        return Response(ManagerReviewSerializer(review).data, status=status.HTTP_200_OK)
