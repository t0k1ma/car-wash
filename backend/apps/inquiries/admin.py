from django.contrib import admin

from apps.inquiries.models import Inquiry, InquiryStatusLog


class InquiryStatusLogInline(admin.TabularInline):
    model = InquiryStatusLog
    extra = 0
    fields = ("old_status", "new_status", "changed_by", "changed_at", "comment")
    readonly_fields = ("old_status", "new_status", "changed_by", "changed_at", "comment")
    can_delete = False


@admin.register(Inquiry)
class InquiryAdmin(admin.ModelAdmin):
    list_display = ("id", "subject", "inquiry_type", "status", "author", "assigned_to", "service", "created_at")
    list_filter = ("status", "inquiry_type", "created_at", "assigned_to")
    search_fields = ("subject", "message", "staff_reply", "author__email", "author__name")
    list_select_related = ("author", "assigned_to", "service")
    readonly_fields = ("created_at", "updated_at", "closed_at")
    ordering = ("-created_at",)
    inlines = [InquiryStatusLogInline]


@admin.register(InquiryStatusLog)
class InquiryStatusLogAdmin(admin.ModelAdmin):
    list_display = ("id", "inquiry", "old_status", "new_status", "changed_by", "changed_at")
    list_filter = ("new_status", "changed_at")
    search_fields = ("inquiry__subject", "comment", "changed_by__email")
    list_select_related = ("inquiry", "changed_by")
    readonly_fields = ("inquiry", "old_status", "new_status", "changed_by", "changed_at", "comment")
