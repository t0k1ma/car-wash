from decimal import Decimal

import pytest
from rest_framework import status
from rest_framework.test import APIClient

from apps.catalog.models import Service, ServiceCategory
from apps.reviews.models import Review
from apps.users.models import User


@pytest.mark.django_db
class TestCatalogAPI:
    def setup_method(self):
        self.client = APIClient()
        self.user1 = User.objects.create_user(email="u1@carwash.ru", password="UserPass123!", name="Клиент 1")
        self.user2 = User.objects.create_user(email="u2@carwash.ru", password="UserPass123!", name="Клиент 2")

        self.cat_wash = ServiceCategory.objects.create(
            name="Мойка кузова", slug="moyka-kuzova", sort_order=1, is_active=True
        )
        self.cat_clean = ServiceCategory.objects.create(
            name="Химчистка", slug="himchistka", sort_order=2, is_active=True
        )
        self.cat_hidden = ServiceCategory.objects.create(
            name="Скрытая", slug="hidden", sort_order=3, is_active=False
        )

        self.srv_express = Service.objects.create(
            category=self.cat_wash,
            name="Экспресс мойка",
            slug="ekspress",
            short_description="Быстрая мойка пеной",
            full_description="Полное описание экспресс мойки",
            included_items=["Пена", "Сушка"],
            price=Decimal("700.00"),
            duration_minutes=20,
            car_class=Service.CarClass.SEDAN,
            is_popular=False,
            is_active=True,
        )
        self.srv_nano = Service.objects.create(
            category=self.cat_wash,
            name="Нано мойка",
            slug="nano",
            short_description="Двухфазная бережная мойка",
            full_description="Полное описание нано мойки",
            included_items=["Две фазы", "Чернение"],
            price=Decimal("1500.00"),
            duration_minutes=45,
            car_class=Service.CarClass.SUV,
            is_popular=True,
            is_active=True,
        )
        self.srv_clean = Service.objects.create(
            category=self.cat_clean,
            name="Полная химчистка",
            slug="full-clean",
            short_description="Чистка всего салона",
            full_description="Экстрактор и пар",
            included_items=["Потолок", "Сиденья"],
            price=Decimal("9000.00"),
            duration_minutes=180,
            car_class=Service.CarClass.ANY,
            is_popular=True,
            is_active=True,
        )
        Service.objects.create(
            category=self.cat_hidden,
            name="Скрытая услуга",
            slug="hidden-srv",
            short_description="Неактивна",
            full_description="Неактивна",
            price=Decimal("500.00"),
            duration_minutes=15,
            is_active=True,
        )

        Review.objects.create(
            author=self.user1,
            service=self.srv_nano,
            rating=5,
            text="Замечательная мойка, буду приезжать ещё раз!",
            status=Review.Status.PUBLISHED,
        )
        Review.objects.create(
            author=self.user2,
            service=self.srv_nano,
            rating=4,
            text="Хорошая мойка, всё чисто и аккуратно.",
            status=Review.Status.PUBLISHED,
        )
        Review.objects.create(
            author=self.user1,
            service=self.srv_express,
            rating=1,
            text="Неопубликованный отзыв не должен влиять на рейтинг.",
            status=Review.Status.PENDING,
        )

    def test_categories_only_active(self):
        res = self.client.get("/api/v1/categories/")
        assert res.status_code == status.HTTP_200_OK
        slugs = [c["slug"] for c in res.data]
        assert slugs == ["moyka-kuzova", "himchistka"]

    def test_catalog_filters_search_and_ordering(self):
        res = self.client.get("/api/v1/services/?category=moyka-kuzova")
        assert res.status_code == status.HTTP_200_OK
        assert res.data["count"] == 2

        res_price = self.client.get("/api/v1/services/?price_min=1000&price_max=5000")
        assert res_price.data["count"] == 1
        assert res_price.data["results"][0]["slug"] == "nano"

        res_duration = self.client.get("/api/v1/services/?duration=long")
        assert res_duration.data["count"] == 1
        assert res_duration.data["results"][0]["slug"] == "full-clean"

        res_car = self.client.get("/api/v1/services/?car_class=sedan")
        assert res_car.data["count"] == 1
        assert res_car.data["results"][0]["slug"] == "ekspress"

        res_popular = self.client.get("/api/v1/services/?is_popular=true")
        assert res_popular.data["count"] == 2

        res_rating = self.client.get("/api/v1/services/?min_rating=4")
        assert res_rating.data["count"] == 1
        assert res_rating.data["results"][0]["slug"] == "nano"
        assert res_rating.data["results"][0]["average_rating"] == 4.5
        assert res_rating.data["results"][0]["reviews_count"] == 2

        res_search = self.client.get("/api/v1/services/?search=Экстрактор")
        assert res_search.data["count"] == 1
        assert res_search.data["results"][0]["slug"] == "full-clean"

        res_order = self.client.get("/api/v1/services/?ordering=-price")
        assert [s["slug"] for s in res_order.data["results"]] == ["full-clean", "nano", "ekspress"]

    def test_service_detail_rating_distribution_and_similar(self):
        res = self.client.get("/api/v1/services/nano/")
        assert res.status_code == status.HTTP_200_OK
        assert res.data["average_rating"] == 4.5
        assert res.data["reviews_count"] == 2
        assert res.data["rating_distribution"]["5"] == 1
        assert res.data["rating_distribution"]["4"] == 1
        assert len(res.data["similar_services"]) == 1
        assert res.data["similar_services"][0]["slug"] == "ekspress"
