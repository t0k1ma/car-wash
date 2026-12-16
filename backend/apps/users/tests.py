import pytest
from rest_framework import status
from rest_framework.test import APIClient

from apps.users.models import User


@pytest.mark.django_db
class TestAuthAPI:
    def setup_method(self):
        self.client = APIClient()

    def test_register_and_login_flow(self):
        register_res = self.client.post(
            "/api/v1/auth/register/",
            {
                "email": "newuser@carwash.ru",
                "name": "Новый Клиент",
                "phone": "+79991112233",
                "password": "StrongPassword123!",
                "password_confirm": "StrongPassword123!",
                "role": "admin",
            },
            format="json",
        )
        assert register_res.status_code == status.HTTP_201_CREATED
        assert "access" in register_res.data
        assert "refresh" in register_res.data
        assert register_res.data["user"]["role"] == User.Role.CLIENT

        login_res = self.client.post(
            "/api/v1/auth/login/",
            {"email": "newuser@carwash.ru", "password": "StrongPassword123!"},
            format="json",
        )
        assert login_res.status_code == status.HTTP_200_OK
        access = login_res.data["access"]
        refresh = login_res.data["refresh"]

        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")
        me_res = self.client.get("/api/v1/auth/me/")
        assert me_res.status_code == status.HTTP_200_OK
        assert me_res.data["email"] == "newuser@carwash.ru"

        patch_res = self.client.patch(
            "/api/v1/auth/me/",
            {"name": "Обновлённое Имя", "phone": "+79990001122", "role": "manager"},
            format="json",
        )
        assert patch_res.status_code == status.HTTP_200_OK
        assert patch_res.data["name"] == "Обновлённое Имя"
        assert patch_res.data["role"] == User.Role.CLIENT

        refresh_res = self.client.post("/api/v1/auth/refresh/", {"refresh": refresh}, format="json")
        assert refresh_res.status_code == status.HTTP_200_OK
        assert "access" in refresh_res.data

    def test_me_requires_auth_and_uses_unified_error_format(self):
        res = self.client.get("/api/v1/auth/me/")
        assert res.status_code == status.HTTP_401_UNAUTHORIZED
        assert "error" in res.data
        assert res.data["error"]["code"] == "authentication_error"
