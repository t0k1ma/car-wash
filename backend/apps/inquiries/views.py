from django.db.models import Count, Q
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import generics, status
from rest_framework.filters import OrderingFilter, SearchFilter
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.catalog.models import Service
from apps.inquiries.filters import InquiryFilter
from apps.inquiries.models import Inquiry
from apps.inquiries.permissions import IsClient, IsManager, IsOwner
from apps.inquiries.serializers import (
    InquiryCreateSerializer,
    InquiryDetailSerializer,
    InquiryListSerializer,
    ManagerInquiryUpdateSerializer,
    ManagerStatsSerializer,
)
from apps.reviews.models import Review


class InquiryCreateView(generics.CreateAPIView):
    permission_classes = [IsClient]
    serializer_class = InquiryCreateSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        inquiry = serializer.save()
        return Response(
            InquiryDetailSerializer(inquiry).data,
            status=status.HTTP_201_CREATED,
        )


class MyInquiryListView(generics.ListAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = InquiryListSerializer
    pagination_class = None

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return Inquiry.objects.none()
        return (
            Inquiry.objects.filter(author=self.request.user)
            .select_related("service", "author", "assigned_to")
            .order_by("-created_at")
        )


class InquiryDetailView(generics.RetrieveAPIView):
    permission_classes = [IsAuthenticated, IsOwner]
    serializer_class = InquiryDetailSerializer

    def get_queryset(self):
        return (
            Inquiry.objects.select_related("service", "author", "assigned_to")
            .prefetch_related("status_logs__changed_by")
        )


class ManagerInquiryListView(generics.ListAPIView):
    permission_classes = [IsManager]
    serializer_class = InquiryListSerializer
    filterset_class = InquiryFilter
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    search_fields = ("subject", "message", "author__name", "author__email")
    ordering_fields = ("created_at", "updated_at", "status")
    ordering = ("-created_at",)

    def get_queryset(self):
        return Inquiry.objects.select_related("service", "author", "assigned_to")


class ManagerInquiryDetailView(generics.RetrieveUpdateAPIView):
    permission_classes = [IsManager]
    http_method_names = ["get", "patch", "head", "options"]

    def get_queryset(self):
        return (
            Inquiry.objects.select_related("service", "author", "assigned_to")
            .prefetch_related("status_logs__changed_by")
        )

    def get_serializer_class(self):
        if self.request.method == "PATCH":
            return ManagerInquiryUpdateSerializer
        return InquiryDetailSerializer

    def update(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        inquiry = serializer.save()
        inquiry.refresh_from_db()
        return Response(InquiryDetailSerializer(inquiry).data, status=status.HTTP_200_OK)


class ManagerStatsView(APIView):
    permission_classes = [IsManager]
    serializer_class = ManagerStatsSerializer

    def get(self, request):
        inquiry_counts = Inquiry.objects.aggregate(
            new_inquiries=Count("id", filter=Q(status=Inquiry.Status.NEW)),
            in_progress_inquiries=Count("id", filter=Q(status=Inquiry.Status.IN_PROGRESS)),
            resolved_inquiries=Count("id", filter=Q(status=Inquiry.Status.RESOLVED)),
            rejected_inquiries=Count("id", filter=Q(status=Inquiry.Status.REJECTED)),
        )
        review_counts = Review.objects.aggregate(
            pending_reviews=Count("id", filter=Q(status=Review.Status.PENDING)),
            published_reviews=Count("id", filter=Q(status=Review.Status.PUBLISHED)),
        )
        total_services = Service.objects.filter(is_active=True, category__is_active=True).count()
        return Response(
            {
                **inquiry_counts,
                **review_counts,
                "total_services": total_services,
            },
            status=status.HTTP_200_OK,
        )
