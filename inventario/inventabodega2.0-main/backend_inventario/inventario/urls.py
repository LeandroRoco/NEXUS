from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView, TokenVerifyView

from . import views
from . import views_auth
from .views import crear_producto, producto_stock_detallado, obtener_stock_bodega

router = DefaultRouter()
router.register(r'productos', views.ProductoViewSet, basename='producto')
router.register(r'bodegas', views.BodegaViewSet, basename='bodega')
router.register(r'inventario', views.InventarioViewSet, basename='inventario')
router.register(r'movimientos', views.MovimientoViewSet, basename='movimiento')
router.register(r'alertas', views.AlertaViewSet, basename='alerta')
router.register(r'registros', views.RegistroEventoViewSet, basename='registro')

urlpatterns = [
    # ===============================
    #            LOGIN
    # ===============================
    path("api/login/", views_auth.login, name="login"),
    path("api/perfil/", views_auth.perfil_usuario, name="perfil"),
    path("api/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("api/token/verify/", TokenVerifyView.as_view(), name="token_verify"),

    # ===============================
    #       INVENTARIO / STOCK
    # ===============================
    path("api/inventario_global/", views.inventario_global, name="inventario_global"),
    path("api/bodegas/<int:bodega_id>/inventario/",
         views.inventario_por_bodega,
         name="inventario_bodega"),
    path("api/mi_inventario_bodega/",
         views.inventario_bodeguero,
         name="inventario_bodeguero"),

    # Stock detallado por producto
    path("api/producto/<int:producto_id>/stock/",
         producto_stock_detallado,
         name="producto_stock"),

    # ===============================
    #     STOCK POR PRODUCTO + BODEGA (NUEVO)
    # ===============================
    path("api/stock/<int:producto_id>/<int:bodega_id>/",
         obtener_stock_bodega,
         name="obtener_stock_bodega"),

    # ===============================
    #     CREAR PRODUCTO (POST)
    # ===============================
    path("api/productos/crear/",
         views.crear_producto,
         name="crear_producto"),

    # ===============================
    #          AJUSTES DE STOCK
    # ===============================
    path("api/ajustar-stock/", views.ajustar_stock, name="ajustar_stock"),
    path("api/agregar-stock/", views.agregar_stock, name="agregar_stock"),
    path("api/ajuste/", views.crear_movimiento_ajuste, name="crear_ajuste"),

    # ===============================
    #        TRANSFERENCIAS
    # ===============================
    path("api/transferencia/", views.TransferenciaView.as_view(), name="transferencia"),
    path("api/historial_transferencias/",
         views.historial_transferencias,
         name="historial_transferencias"),

    # REPORTES
    path("api/reportes/", views.reportes_movimientos, name="reportes"),

    # ALERTAS
    path("api/alertas_recientes/", views.alertas_recientes, name="alertas_recientes"),

    # EXPORTAR
    path("api/exportar_inventario_excel/",
         views.exportar_inventario_excel,
         name="exportar_inventario"),
    path("api/exportar_reportes_excel/",
         views.exportar_reportes_excel,
         name="exportar_reportes"),

    # DASHBOARD
    path("api/dashboard_stats/", views.dashboard_stats, name="dashboard_stats"),

    # RECUPERAR / CAMBIAR CONTRASEÑA
    path("api/recuperar_contrasena/",
         views_auth.recuperar_contrasena,
         name="recuperar_contrasena"),
    path("api/cambiar_password/",
         views_auth.cambiar_password,
         name="cambiar_password"),

    # LOGOUT
    path("api/logout/", views_auth.logout_view, name="logout"),

    # ===============================
    #   ROUTER DRF → AL FINAL
    # ===============================
    path("api/", include(router.urls)),
]
