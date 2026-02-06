from rest_framework import permissions
from accounts.models import User


class ProjectPermission(permissions.BasePermission):
    """Admin: full access. Employee: read-only for projects, time logs handled in time_logs app."""

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.user.role == User.Role.ADMIN:
            return True
        if request.user.role == User.Role.EMPLOYEE:
            return request.method in permissions.SAFE_METHODS
        return False
