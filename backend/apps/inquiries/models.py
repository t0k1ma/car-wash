from django.conf import settings
from django.db import models


class Inquiry(models.Model):
    class InquiryType(models.TextChoices):
        QUESTION = "question", "Вопрос"
        COMPLAINT = "complaint", "Жалоба"
        BOOKING = "booking", "Запись на услугу"
        SUGGESTION = "suggestion", "Предложение"

    class Status(models.TextChoices):
        NEW = "new", "Новое"
        IN_PROGRESS = "in_progress", "В работе"
        RESOLVED = "resolved", "Решено"
        REJECTED = "rejected", "Отклонено"

    ALLOWED_TRANSITIONS = {
        Status.NEW: {Status.IN_PROGRESS},
        Status.IN_PROGRESS: {Status.RESOLVED, Status.REJECTED},
        Status.RESOLVED: set(),
        Status.REJECTED: set(),
    }

    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="inquiries",
        verbose_name="Автор",
    )
    subject = models.CharField("Тема", max_length=200)
    message = models.TextField("Сообщение")
    inquiry_type = models.CharField(
        "Тип обращения",
        max_length=20,
        choices=InquiryType.choices,
        default=InquiryType.QUESTION,
        db_index=True,
    )
    service = models.ForeignKey(
        "catalog.Service",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="inquiries",
        verbose_name="Связанная услуга",
    )
    status = models.CharField(
        "Статус",
        max_length=20,
        choices=Status.choices,
        default=Status.NEW,
        db_index=True,
    )
    assigned_to = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="assigned_inquiries",
        verbose_name="Ответственный",
    )
    staff_reply = models.TextField("Ответ сотрудника", blank=True, default="")
    created_at = models.DateTimeField("Дата создания", auto_now_add=True)
    updated_at = models.DateTimeField("Дата обновления", auto_now=True)
    closed_at = models.DateTimeField("Дата закрытия", null=True, blank=True)

    class Meta:
        verbose_name = "Обращение"
        verbose_name_plural = "Обращения"
        ordering = ["-created_at"]

    def __str__(self):
        return f"#{self.pk} {self.subject} ({self.get_status_display()})"

    def can_transition_to(self, new_status):
        return new_status in self.ALLOWED_TRANSITIONS.get(self.status, set())


class InquiryStatusLog(models.Model):
    inquiry = models.ForeignKey(
        Inquiry,
        on_delete=models.CASCADE,
        related_name="status_logs",
        verbose_name="Обращение",
    )
    old_status = models.CharField(
        "Старый статус",
        max_length=20,
        choices=Inquiry.Status.choices,
        blank=True,
        default="",
    )
    new_status = models.CharField(
        "Новый статус",
        max_length=20,
        choices=Inquiry.Status.choices,
    )
    changed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name="inquiry_status_changes",
        verbose_name="Кто изменил",
    )
    changed_at = models.DateTimeField("Когда изменено", auto_now_add=True)
    comment = models.TextField("Комментарий", blank=True, default="")

    class Meta:
        verbose_name = "Запись журнала статусов"
        verbose_name_plural = "Журнал смены статусов"
        ordering = ["-changed_at"]

    def __str__(self):
        return f"#{self.inquiry_id}: {self.old_status} -> {self.new_status}"
