from rest_framework.permissions import BasePermission

from apps.users.models import User


class IsClient(BasePermission):
    message = "Доступ разрешён только клиентам."

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role in (User.Role.CLIENT, User.Role.ADMIN)
        )


class IsManager(BasePermission):
    message = "Доступ разрешён только менеджерам и администраторам."

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_manager_or_admin
        )


class IsOwner(BasePermission):
    message = "У вас нет доступа к этому объекту."

    def has_object_permission(self, request, view, obj):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.user.is_manager_or_admin:
            return True
        return getattr(obj, "author_id", None) == request.user.id
