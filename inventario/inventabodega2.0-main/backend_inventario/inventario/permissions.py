from rest_framework.permissions import BasePermission, SAFE_METHODS

# -------------------------------
# ADMIN + JEFE
# -------------------------------
class IsAdminOrJefe(BasePermission):
    def has_permission(self, request, view):
        return (
            request.user.is_authenticated and
            request.user.rol in ["ADMIN", "JEFE"]
        )

# -------------------------------
# ADMIN + JEFE pueden modificar
# Bodeguero solo lectura
# -------------------------------
class IsAdminJefeOrReadOnly(BasePermission):
    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:  # GET, HEAD, OPTIONS
            return True
        return (
            request.user.is_authenticated and
            request.user.rol in ["ADMIN", "JEFE"]
        )

# -------------------------------
# ADMIN puede modificar
# JEFE + BODEGUERO solo lectura
# -------------------------------
class IsAdminOrReadOnly(BasePermission):
    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        return (
            request.user.is_authenticated and
            request.user.rol == "ADMIN"
        )
