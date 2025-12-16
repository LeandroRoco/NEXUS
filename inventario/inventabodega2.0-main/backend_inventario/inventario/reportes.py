# inventario/reportes.py — FIX v3

from rest_framework import serializers
from .models import Movimiento, RegistroEvento


# ============================================================
#     SERIALIZER DE MOVIMIENTOS (SIN MOTIVO)
# ============================================================

class ReporteMovimientoSerializer(serializers.ModelSerializer):
    producto = serializers.CharField(source="producto.nombre")
    origen = serializers.CharField(source="origen.nombre", default="—")
    destino = serializers.CharField(source="destino.nombre", default="—")
    usuario = serializers.CharField(source="usuario.username", default="Sistema")

    class Meta:
        model = Movimiento
        fields = [
            "id",
            "fecha",
            "tipo",
            "producto",
            "origen",
            "destino",
            "cantidad",
            "usuario",
        ]


# ============================================================
#     SERIALIZER DE AJUSTES
# ============================================================

class ReporteAjusteSerializer(serializers.ModelSerializer):
    usuario = serializers.CharField(source="usuario.username", default="Sistema")

    class Meta:
        model = RegistroEvento
        fields = [
            "id",
            "fecha",
            "descripcion",
            "usuario",
        ]
