from django.urls import path

from apps.inquiries.views import (
    InquiryCreateView,
    InquiryDetailView,
    ManagerInquiryDetailView,
    ManagerInquiryListView,
    ManagerStatsView,
    MyInquiryListView,
)

urlpatterns = [
    path("inquiries/", InquiryCreateView.as_view(), name="inquiry-create"),
    path("inquiries/mine/", MyInquiryListView.as_view(), name="inquiry-mine"),
    path("inquiries/<int:pk>/", InquiryDetailView.as_view(), name="inquiry-detail"),
    path("manager/inquiries/", ManagerInquiryListView.as_view(), name="manager-inquiry-list"),
    path("manager/inquiries/<int:pk>/", ManagerInquiryDetailView.as_view(), name="manager-inquiry-detail"),
    path("manager/stats/", ManagerStatsView.as_view(), name="manager-stats"),
]
