from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import Usuario, Producto, Bodega, InventarioBodega, Movimiento, Alerta, RegistroEvento
# Register your models here.

class UsuarioAdmin(UserAdmin):
    fieldsets = (
        (None, {"fields": ("username", "password")}),
        ("Información personal", {"fields": ("first_name", "last_name", "email")}),
        ("Permisos", {"fields": ("is_active", "is_staff", "is_superuser", "groups", "user_permissions")}),
        ("Rol del sistema", {"fields": ("rol",)}),
        ("Fechas importantes", {"fields": ("last_login", "date_joined")}),
    )
                                                #credencial
    list_display = ("username", "email", "rol", "credencial", "is_staff")
    list_filter = ("rol", "is_staff", "is_superuser", "is_active")

admin.site.register(Usuario, UsuarioAdmin)
admin.site.register(Producto)
admin.site.register(Bodega)
admin.site.register(InventarioBodega)
admin.site.register(Movimiento)
admin.site.register(Alerta)
admin.site.register(RegistroEvento)

#admin1
#qwertzxc1