import pytest
from rest_framework import status
from rest_framework.test import APIClient

from apps.inquiries.models import Inquiry, InquiryStatusLog
from apps.users.models import User


@pytest.mark.django_db
class TestInquiriesAPI:
    def setup_method(self):
        self.client1 = User.objects.create_user(
            email="inq1@carwash.ru", password="UserPass123!", name="Клиент 1", role=User.Role.CLIENT
        )
        self.client2 = User.objects.create_user(
            email="inq2@carwash.ru", password="UserPass123!", name="Клиент 2", role=User.Role.CLIENT
        )
        self.manager = User.objects.create_user(
            email="mgr@carwash.ru", password="UserPass123!", name="Менеджер", role=User.Role.MANAGER
        )

    def _auth(self, user):
        api = APIClient()
        api.force_authenticate(user=user)
        return api

    def test_inquiry_idor_and_manager_access(self):
        api1 = self._auth(self.client1)
        api2 = self._auth(self.client2)

        create_res = api1.post(
            "/api/v1/inquiries/",
            {
                "subject": "Запись на завтра",
                "message": "Подскажите свободное время на завтра утром.",
                "inquiry_type": Inquiry.InquiryType.BOOKING,
            },
            format="json",
        )
        assert create_res.status_code == status.HTTP_201_CREATED
        inq_id = create_res.data["id"]

        assert api2.get(f"/api/v1/inquiries/{inq_id}/").status_code == status.HTTP_403_FORBIDDEN
        assert api1.get(f"/api/v1/inquiries/{inq_id}/").status_code == status.HTTP_200_OK
        assert api1.get("/api/v1/manager/inquiries/").status_code == status.HTTP_403_FORBIDDEN
        assert api1.get("/api/v1/manager/stats/").status_code == status.HTTP_403_FORBIDDEN

    def test_inquiry_status_transitions_and_logs(self):
        api1 = self._auth(self.client1)
        api_mgr = self._auth(self.manager)

        inq_id = api1.post(
            "/api/v1/inquiries/",
            {
                "subject": "Жалоба на ожидание",
                "message": "Прождали 20 минут до начала мойки в боксе.",
                "inquiry_type": Inquiry.InquiryType.COMPLAINT,
            },
            format="json",
        ).data["id"]

        bad_jump = api_mgr.patch(
            f"/api/v1/manager/inquiries/{inq_id}/",
            {"status": Inquiry.Status.RESOLVED, "staff_reply": "Сразу закрыть"},
            format="json",
        )
        assert bad_jump.status_code == status.HTTP_400_BAD_REQUEST

        take_res = api_mgr.patch(
            f"/api/v1/manager/inquiries/{inq_id}/",
            {"action": "take", "comment": "Принято в работу"},
            format="json",
        )
        assert take_res.status_code == status.HTTP_200_OK
        assert take_res.data["status"] == Inquiry.Status.IN_PROGRESS
        assert take_res.data["assigned_to"]["id"] == self.manager.id

        reject_no_comment = api_mgr.patch(
            f"/api/v1/manager/inquiries/{inq_id}/",
            {"status": Inquiry.Status.REJECTED},
            format="json",
        )
        assert reject_no_comment.status_code == status.HTTP_400_BAD_REQUEST

        resolve_res = api_mgr.patch(
            f"/api/v1/manager/inquiries/{inq_id}/",
            {
                "status": Inquiry.Status.RESOLVED,
                "staff_reply": "Приносим извинения, подарили бонусную сушку.",
                "comment": "Вопрос улажен с клиентом",
            },
            format="json",
        )
        assert resolve_res.status_code == status.HTTP_200_OK
        assert resolve_res.data["status"] == Inquiry.Status.RESOLVED
        assert resolve_res.data["closed_at"] is not None
        assert len(resolve_res.data["status_logs"]) == 2
        assert InquiryStatusLog.objects.filter(inquiry_id=inq_id).count() == 2

        reopen_res = api_mgr.patch(
            f"/api/v1/manager/inquiries/{inq_id}/",
            {"status": Inquiry.Status.IN_PROGRESS},
            format="json",
        )
        assert reopen_res.status_code == status.HTTP_400_BAD_REQUEST

        stats_res = api_mgr.get("/api/v1/manager/stats/")
        assert stats_res.status_code == status.HTTP_200_OK
        assert stats_res.data["resolved_inquiries"] == 1
