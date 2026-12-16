from rest_framework import serializers

from apps.catalog.models import Service
from apps.reviews.models import Review


class ReviewServiceShortSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)

    class Meta:
        model = Service
        fields = ("id", "name", "slug", "category_name")


class ReviewAuthorShortSerializer(serializers.Serializer):
    id = serializers.IntegerField(read_only=True)
    name = serializers.CharField(read_only=True)
    email = serializers.EmailField(read_only=True)


class ServiceReviewSerializer(serializers.ModelSerializer):
    author_name = serializers.CharField(source="author.name", read_only=True)

    class Meta:
        model = Review
        fields = ("id", "author_name", "rating", "text", "created_at")


class MyReviewSerializer(serializers.ModelSerializer):
    service = ReviewServiceShortSerializer(read_only=True)
    status_display = serializers.CharField(source="get_status_display", read_only=True)

    class Meta:
        model = Review
        fields = (
            "id",
            "service",
            "rating",
            "text",
            "status",
            "status_display",
            "rejection_reason",
            "created_at",
            "updated_at",
        )


class ReviewCreateSerializer(serializers.ModelSerializer):
    service = serializers.PrimaryKeyRelatedField(
        queryset=Service.objects.filter(is_active=True, category__is_active=True),
        required=False,
    )
    service_slug = serializers.SlugField(write_only=True, required=False)

    class Meta:
        model = Review
        fields = ("id", "service", "service_slug", "rating", "text", "status", "created_at")
        read_only_fields = ("id", "status", "created_at")

    def validate_text(self, value):
        cleaned = value.strip()
        if len(cleaned) < 10:
            raise serializers.ValidationError("Текст отзыва должен содержать минимум 10 символов.")
        if len(cleaned) > 1000:
            raise serializers.ValidationError("Текст отзыва не должен превышать 1000 символов.")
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
                raise serializers.ValidationError({"service_slug": "Услуга не найдена."})
            attrs["service"] = service

        if not attrs.get("service"):
            raise serializers.ValidationError({"service": "Укажите услугу."})

        user = self.context["request"].user
        if Review.objects.filter(author=user, service=attrs["service"]).exists():
            raise serializers.ValidationError("Вы уже оставили отзыв на эту услугу.")
        return attrs

    def create(self, validated_data):
        return Review.objects.create(
            author=self.context["request"].user,
            service=validated_data["service"],
            rating=validated_data["rating"],
            text=validated_data["text"],
            status=Review.Status.PENDING,
        )


class ReviewUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Review
        fields = ("rating", "text")

    def validate_text(self, value):
        cleaned = value.strip()
        if len(cleaned) < 10:
            raise serializers.ValidationError("Текст отзыва должен содержать минимум 10 символов.")
        if len(cleaned) > 1000:
            raise serializers.ValidationError("Текст отзыва не должен превышать 1000 символов.")
        return cleaned

    def validate(self, attrs):
        if self.instance and self.instance.status == Review.Status.PUBLISHED:
            raise serializers.ValidationError("Опубликованный отзыв нельзя редактировать.")
        return attrs

    def update(self, instance, validated_data):
        instance.rating = validated_data.get("rating", instance.rating)
        instance.text = validated_data.get("text", instance.text)
        instance.status = Review.Status.PENDING
        instance.rejection_reason = ""
        instance.save()
        return instance


class ManagerReviewSerializer(serializers.ModelSerializer):
    author = ReviewAuthorShortSerializer(read_only=True)
    service = ReviewServiceShortSerializer(read_only=True)
    status_display = serializers.CharField(source="get_status_display", read_only=True)

    class Meta:
        model = Review
        fields = (
            "id",
            "author",
            "service",
            "rating",
            "text",
            "status",
            "status_display",
            "rejection_reason",
            "created_at",
            "updated_at",
        )


class ReviewRejectSerializer(serializers.Serializer):
    rejection_reason = serializers.CharField(min_length=3, max_length=500, required=False)
    reason = serializers.CharField(min_length=3, max_length=500, required=False)

    def validate(self, attrs):
        reason = (attrs.get("rejection_reason") or attrs.get("reason") or "").strip()
        if len(reason) < 3:
            raise serializers.ValidationError({"rejection_reason": "Укажите причину отклонения (минимум 3 символа)."})
        attrs["rejection_reason"] = reason
        return attrs
