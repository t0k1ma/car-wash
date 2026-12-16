from django.core.validators import MinValueValidator
from django.db import models
from django.db.models import Avg, Count, Q


class ServiceCategory(models.Model):
    name = models.CharField("Название", max_length=120)
    slug = models.SlugField("Slug", max_length=140, unique=True)
    description = models.TextField("Описание", blank=True, default="")
    icon = models.CharField("Иконка Lucide", max_length=60, default="Droplets")
    sort_order = models.PositiveIntegerField("Порядок сортировки", default=0, db_index=True)
    is_active = models.BooleanField("Активна", default=True, db_index=True)

    class Meta:
        verbose_name = "Категория услуг"
        verbose_name_plural = "Категории услуг"
        ordering = ["sort_order", "name"]

    def __str__(self):
        return self.name


class ServiceQuerySet(models.QuerySet):
    def with_rating_stats(self):
        return self.annotate(
            _average_rating=Avg(
                "reviews__rating",
                filter=Q(reviews__status="published"),
            ),
            _reviews_count=Count(
                "reviews",
                filter=Q(reviews__status="published"),
                distinct=True,
            ),
        )


class Service(models.Model):
    class CarClass(models.TextChoices):
        SEDAN = "sedan", "Седан"
        SUV = "suv", "Внедорожник / Кроссовер"
        VAN = "van", "Минивэн / Микроавтобус"
        ANY = "any", "Любой"

    category = models.ForeignKey(
        ServiceCategory,
        on_delete=models.PROTECT,
        related_name="services",
        verbose_name="Категория",
    )
    name = models.CharField("Название", max_length=160)
    slug = models.SlugField("Slug", max_length=180, unique=True)
    short_description = models.CharField("Краткое описание", max_length=300)
    full_description = models.TextField("Полное описание")
    included_items = models.JSONField("Что входит", default=list, blank=True)
    price = models.DecimalField(
        "Цена",
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(0)],
    )
    duration_minutes = models.PositiveIntegerField(
        "Длительность (мин)",
        validators=[MinValueValidator(1)],
    )
    car_class = models.CharField(
        "Класс автомобиля",
        max_length=16,
        choices=CarClass.choices,
        default=CarClass.ANY,
        db_index=True,
    )
    image = models.ImageField("Изображение", upload_to="services/", blank=True, null=True)
    is_active = models.BooleanField("Активна", default=True, db_index=True)
    is_popular = models.BooleanField("Популярная", default=False, db_index=True)
    created_at = models.DateTimeField("Дата создания", auto_now_add=True)
    updated_at = models.DateTimeField("Дата обновления", auto_now=True)

    objects = ServiceQuerySet.as_manager()

    class Meta:
        verbose_name = "Услуга"
        verbose_name_plural = "Услуги"
        ordering = ["-is_popular", "name"]

    def __str__(self):
        return self.name

    @property
    def average_rating(self):
        if hasattr(self, "_average_rating"):
            val = self._average_rating
        else:
            val = self.reviews.filter(status="published").aggregate(avg=Avg("rating"))["avg"]
        return round(float(val or 0), 2)

    @property
    def reviews_count(self):
        if hasattr(self, "_reviews_count"):
            return int(self._reviews_count or 0)
        return self.reviews.filter(status="published").count()
