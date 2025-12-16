from rest_framework import serializers
from .models import (
    Producto, Bodega, InventarioBodega,
    Movimiento, Alerta, RegistroEvento
)


class ProductoSerializer(serializers.ModelSerializer):
    # Campo adicional proveniente del frontend
    bodega_inicial = serializers.IntegerField(write_only=True, required=False, allow_null=True)

    class Meta:
        model = Producto
        fields = [
            'id',
            'nombre',
            'codigo',
            'precio',
            'descripcion',
            'umbral_min',
            'umbral_max',
            'bodega_inicial'
        ]

    # VALIDACIONES (corregidas)
    def validate(self, data):
        nombre = data.get("nombre")
        codigo = data.get("codigo")
        instance = getattr(self, "instance", None)

        # Validar nombre único
        qs_nombre = Producto.objects.filter(nombre__iexact=nombre)
        if instance:
            qs_nombre = qs_nombre.exclude(id=instance.id)
        if qs_nombre.exists():
            raise serializers.ValidationError({
                "nombre": "Ya existe un producto con este nombre."
            })

        # Validar código único
        qs_codigo = Producto.objects.filter(codigo__iexact=codigo)
        if instance:
            qs_codigo = qs_codigo.exclude(id=instance.id)
        if qs_codigo.exists():
            raise serializers.ValidationError({
                "codigo": "El código ya está en uso."
            })

        return data


class BodegaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Bodega
        fields = '__all__'


class InventarioBodegaSerializer(serializers.ModelSerializer):
    producto_nombre = serializers.CharField(source='producto.nombre', read_only=True)
    bodega_nombre = serializers.CharField(source='bodega.nombre', read_only=True)

    class Meta:
        model = InventarioBodega
        fields = '__all__'


class MovimientoSerializer(serializers.ModelSerializer):
    producto_nombre = serializers.CharField(source='producto.nombre', read_only=True)
    origen_nombre = serializers.CharField(source='origen.nombre', read_only=True)
    destino_nombre = serializers.CharField(source='destino.nombre', read_only=True)

    class Meta:
        model = Movimiento
        fields = '__all__'


class AlertaSerializer(serializers.ModelSerializer):
    producto_nombre = serializers.CharField(source='producto.nombre', read_only=True)
    bodega_nombre = serializers.CharField(source='bodega.nombre', read_only=True)

    class Meta:
        model = Alerta
        fields = '__all__'


class RegistroEventoSerializer(serializers.ModelSerializer):
    class Meta:
        model = RegistroEvento
        fields = '__all__'

class ProductoSerializer(serializers.ModelSerializer):
    bodega_inicial = serializers.IntegerField(write_only=True, required=False)

    class Meta:
        model = Producto
        fields = [
            'id', 'nombre', 'codigo', 'precio', 'descripcion',
            'umbral_min', 'umbral_max', 'bodega_inicial'
        ]

