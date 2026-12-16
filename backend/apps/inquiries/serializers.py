from django.db import transaction
from django.utils import timezone
from drf_spectacular.utils import extend_schema_field
from rest_framework import serializers

from apps.catalog.models import Service
from apps.inquiries.models import Inquiry, InquiryStatusLog
from apps.users.models import User


class InquiryUserShortSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("id", "name", "email", "phone")


class InquiryStaffShortSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("id", "name", "email")


class InquiryServiceShortSerializer(serializers.ModelSerializer):
    class Meta:
        model = Service
        fields = ("id", "name", "slug")


class InquiryStatusLogSerializer(serializers.ModelSerializer):
    old_status_display = serializers.CharField(source="get_old_status_display", read_only=True)
    new_status_display = serializers.CharField(source="get_new_status_display", read_only=True)
    changed_by_name = serializers.SerializerMethodField()

    class Meta:
        model = InquiryStatusLog
        fields = (
            "id",
            "old_status",
            "old_status_display",
            "new_status",
            "new_status_display",
            "changed_by_name",
            "changed_at",
            "comment",
        )

    @extend_schema_field(serializers.CharField(allow_null=True))
    def get_changed_by_name(self, obj):
        return obj.changed_by.name if obj.changed_by else None


class InquiryListSerializer(serializers.ModelSerializer):
    inquiry_type_display = serializers.CharField(source="get_inquiry_type_display", read_only=True)
    status_display = serializers.CharField(source="get_status_display", read_only=True)
    service = InquiryServiceShortSerializer(read_only=True)
    author = InquiryUserShortSerializer(read_only=True)
    assigned_to = InquiryStaffShortSerializer(read_only=True)

    class Meta:
        model = Inquiry
        fields = (
            "id",
            "subject",
            "inquiry_type",
            "inquiry_type_display",
            "status",
            "status_display",
            "service",
            "author",
            "assigned_to",
            "created_at",
            "updated_at",
            "closed_at",
        )


class InquiryDetailSerializer(InquiryListSerializer):
    status_logs = InquiryStatusLogSerializer(many=True, read_only=True)

    class Meta(InquiryListSerializer.Meta):
        fields = InquiryListSerializer.Meta.fields + (
            "message",
            "staff_reply",
            "status_logs",
        )


class InquiryCreateSerializer(serializers.ModelSerializer):
    service = serializers.PrimaryKeyRelatedField(
        queryset=Service.objects.filter(is_active=True, category__is_active=True),
        required=False,
        allow_null=True,
    )
    service_slug = serializers.SlugField(write_only=True, required=False, allow_blank=True, allow_null=True)

    class Meta:
        model = Inquiry
        fields = ("id", "subject", "message", "inquiry_type", "service", "service_slug", "status", "created_at")
        read_only_fields = ("id", "status", "created_at")

    def validate_subject(self, value):
        cleaned = value.strip()
        if len(cleaned) < 3:
            raise serializers.ValidationError("Тема должна содержать минимум 3 символа.")
        return cleaned

    def validate_message(self, value):
        cleaned = value.strip()
        if len(cleaned) < 10:
            raise serializers.ValidationError("Сообщение должно содержать минимум 10 символов.")
        return cleaned

    def validate(self, attrs):
        service = attrs.get("service")
        service_slug = attrs.pop("service_slug", None)
        if not service and service_slug:
            service = Service.objects.filter(
                slug=service_slug,
                is_active=True,
                category__is_active=True,
            ).first()
            if not service:
                raise serializers.ValidationError({"service_slug": "Связанная услуга не найдена."})
            attrs["service"] = service
        return attrs

    def create(self, validated_data):
        return Inquiry.objects.create(
            author=self.context["request"].user,
            subject=validated_data["subject"],
            message=validated_data["message"],
            inquiry_type=validated_data["inquiry_type"],
            service=validated_data.get("service"),
            status=Inquiry.Status.NEW,
        )


class ManagerInquiryUpdateSerializer(serializers.Serializer):
    action = serializers.ChoiceField(choices=["take"], required=False)
    status = serializers.ChoiceField(choices=Inquiry.Status.choices, required=False)
    assigned_to = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.filter(role__in=[User.Role.MANAGER, User.Role.ADMIN]),
        required=False,
        allow_null=True,
    )
    staff_reply = serializers.CharField(required=False, allow_blank=True)
    comment = serializers.CharField(required=False, allow_blank=True, default="")

    def validate(self, attrs):
        instance = self.instance
        action = attrs.get("action")
        new_status = Inquiry.Status.IN_PROGRESS if action == "take" else attrs.get("status")
        comment = (attrs.get("comment") or "").strip()

        if new_status and new_status != instance.status:
            if not instance.can_transition_to(new_status):
                raise serializers.ValidationError(
                    {
                        "status": (
                            f"Недопустимый переход статуса из «{instance.get_status_display()}» "
                            f"в «{dict(Inquiry.Status.choices).get(new_status, new_status)}»."
                        )
                    }
                )
            if new_status == Inquiry.Status.REJECTED and len(comment) < 3:
                raise serializers.ValidationError(
                    {"comment": "Для отклонения обращения обязателен комментарий (минимум 3 символа)."}
                )

        attrs["_target_status"] = new_status
        attrs["_clean_comment"] = comment
        return attrs

    @transaction.atomic
    def update(self, instance, validated_data):
        request = self.context["request"]
        action = validated_data.get("action")
        target_status = validated_data.get("_target_status")
        comment = validated_data.get("_clean_comment", "")

        if "staff_reply" in validated_data:
            instance.staff_reply = validated_data["staff_reply"].strip()

        if "assigned_to" in validated_data:
            instance.assigned_to = validated_data["assigned_to"]
        elif action == "take" or (target_status == Inquiry.Status.IN_PROGRESS and instance.assigned_to is None):
            instance.assigned_to = request.user

        if target_status and target_status != instance.status:
            old_status = instance.status
            instance.status = target_status
            if target_status in (Inquiry.Status.RESOLVED, Inquiry.Status.REJECTED):
                instance.closed_at = timezone.now()
            instance.save()
            InquiryStatusLog.objects.create(
                inquiry=instance,
                old_status=old_status,
                new_status=target_status,
                changed_by=request.user,
                comment=comment,
            )
        else:
            instance.save()

        return instance


class ManagerStatsSerializer(serializers.Serializer):
    new_inquiries = serializers.IntegerField()
    in_progress_inquiries = serializers.IntegerField()
    resolved_inquiries = serializers.IntegerField()
    rejected_inquiries = serializers.IntegerField()
    pending_reviews = serializers.IntegerField()
    published_reviews = serializers.IntegerField()
    total_services = serializers.IntegerField()
