from decimal import Decimal

import pytest
from rest_framework import status
from rest_framework.test import APIClient

from apps.catalog.models import Service, ServiceCategory
from apps.reviews.models import Review
from apps.users.models import User


@pytest.mark.django_db
class TestReviewsAPI:
    def setup_method(self):
        self.client1 = User.objects.create_user(
            email="c1@carwash.ru", password="UserPass123!", name="Клиент 1", role=User.Role.CLIENT
        )
        self.client2 = User.objects.create_user(
            email="c2@carwash.ru", password="UserPass123!", name="Клиент 2", role=User.Role.CLIENT
        )
        self.manager = User.objects.create_user(
            email="mgr@carwash.ru", password="UserPass123!", name="Менеджер", role=User.Role.MANAGER
        )
        cat = ServiceCategory.objects.create(name="Мойка", slug="moyka", sort_order=1)
        self.service = Service.objects.create(
            category=cat,
            name="Детейлинг мойка",
            slug="detailing-wash",
            short_description="Кратко",
            full_description="Подробно",
            price=Decimal("2000.00"),
            duration_minutes=60,
        )

    def _auth(self, user):
        api = APIClient()
        api.force_authenticate(user=user)
        return api

    def test_create_unique_review_and_recalculate_rating_on_publish(self):
        api_guest = APIClient()
        assert api_guest.post("/api/v1/reviews/", {}).status_code == status.HTTP_401_UNAUTHORIZED

        api_mgr = self._auth(self.manager)
        mgr_res = api_mgr.post(
            "/api/v1/reviews/",
            {"service": self.service.id, "rating": 5, "text": "Попытка менеджера оставить отзыв."},
            format="json",
        )
        assert mgr_res.status_code == status.HTTP_403_FORBIDDEN

        api1 = self._auth(self.client1)
        res = api1.post(
            "/api/v1/reviews/",
            {"service": self.service.id, "rating": 5, "text": "Отличная работа, всё блестит!"},
            format="json",
        )
        assert res.status_code == status.HTTP_201_CREATED
        assert res.data["status"] == Review.Status.PENDING
        review_id = res.data["id"]

        dup_res = api1.post(
            "/api/v1/reviews/",
            {"service": self.service.id, "rating": 4, "text": "Повторный отзыв на ту же услугу."},
            format="json",
        )
        assert dup_res.status_code == status.HTTP_400_BAD_REQUEST

        srv_before = api_guest.get(f"/api/v1/services/{self.service.slug}/")
        assert srv_before.data["average_rating"] == 0.0
        assert srv_before.data["reviews_count"] == 0

        pub_res = api_mgr.post(f"/api/v1/manager/reviews/{review_id}/publish/")
        assert pub_res.status_code == status.HTTP_200_OK
        assert pub_res.data["status"] == Review.Status.PUBLISHED

        srv_after = api_guest.get(f"/api/v1/services/{self.service.slug}/")
        assert srv_after.data["average_rating"] == 5.0
        assert srv_after.data["reviews_count"] == 1

    def test_review_idor_edit_and_reject_moderation(self):
        api1 = self._auth(self.client1)
        api2 = self._auth(self.client2)
        api_mgr = self._auth(self.manager)

        created = api1.post(
            "/api/v1/reviews/",
            {"service": self.service.id, "rating": 4, "text": "Неплохо, но можно лучше."},
            format="json",
        ).data

        idor_patch = api2.patch(
            f"/api/v1/reviews/{created['id']}/",
            {"rating": 1, "text": "Чужой отзыв пытаюсь поменять"},
            format="json",
        )
        assert idor_patch.status_code == status.HTTP_403_FORBIDDEN

        reject_no_reason = api_mgr.post(f"/api/v1/manager/reviews/{created['id']}/reject/", {}, format="json")
        assert reject_no_reason.status_code == status.HTTP_400_BAD_REQUEST

        reject_ok = api_mgr.post(
            f"/api/v1/manager/reviews/{created['id']}/reject/",
            {"rejection_reason": "Уточните детали визита."},
            format="json",
        )
        assert reject_ok.status_code == status.HTTP_200_OK
        assert reject_ok.data["status"] == Review.Status.REJECTED

        edit_ok = api1.patch(
            f"/api/v1/reviews/{created['id']}/",
            {"rating": 5, "text": "Дополнил отзыв после замечания модератора."},
            format="json",
        )
        assert edit_ok.status_code == status.HTTP_200_OK
        assert edit_ok.data["status"] == Review.Status.PENDING

        api_mgr.post(f"/api/v1/manager/reviews/{created['id']}/publish/")
        edit_published = api1.patch(
            f"/api/v1/reviews/{created['id']}/",
            {"rating": 2, "text": "Пытаюсь отредактировать опубликованный."},
            format="json",
        )
        assert edit_published.status_code == status.HTTP_400_BAD_REQUEST
