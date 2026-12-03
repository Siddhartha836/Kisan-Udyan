from rest_framework.permissions import BasePermission

class HasRole(BasePermission):
    allowed_roles = []

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        return request.user.role in self.allowed_roles or request.user.role == 'SUPER_ADMIN' or request.user.is_superuser


class IsFarmer(BasePermission):
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and (request.user.role == 'FARMER' or request.user.is_superuser)


class IsProvider(BasePermission):
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and (request.user.role in ['PROVIDER', 'SUPER_ADMIN'] or request.user.is_superuser)


class IsDistrictAdmin(BasePermission):
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and (request.user.role in ['DISTRICT_ADMIN', 'STATE_ADMIN', 'SUPER_ADMIN'] or request.user.is_superuser)


class IsStateAdmin(BasePermission):
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and (request.user.role in ['STATE_ADMIN', 'SUPER_ADMIN'] or request.user.is_superuser)


class IsSuperAdmin(BasePermission):
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and (request.user.role == 'SUPER_ADMIN' or request.user.is_superuser)
