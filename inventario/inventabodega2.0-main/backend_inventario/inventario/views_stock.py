from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from .models import Stock, Movimiento, Producto, Bodega


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def ajustar_stock(request):
    try:
        producto_id = request.data.get("producto_id")
        bodega_id = request.data.get("bodega_id")
        nuevo_stock = int(request.data.get("nuevo_stock"))

        if nuevo_stock < 0:
            return Response({"error": "El stock no puede ser negativo."}, status=400)

        producto = Producto.objects.get(id=producto_id)
        bodega = Bodega.objects.get(id=bodega_id)

        # buscar el stock actual del producto en esa bodega
        stock_obj, creado = Stock.objects.get_or_create(
            producto=producto,
            bodega=bodega,
            defaults={"cantidad": 0},
        )

        # calcular diferencia
        diferencia = nuevo_stock - stock_obj.cantidad

        # actualizar stock
        stock_obj.cantidad = nuevo_stock
        stock_obj.save()

        # registrar movimiento
        Movimiento.objects.create(
            tipo="AJUSTE",
            producto=producto,
            bodega_origen=bodega,
            cantidad=abs(diferencia),
            descripcion=f"Ajuste de stock desde {stock_obj.cantidad} a {nuevo_stock}"
        )

        return Response(
            {"mensaje": "Stock actualizado correctamente", "nuevo_stock": nuevo_stock},
            status=200
        )

    except Producto.DoesNotExist:
        return Response({"error": "Producto no encontrado"}, status=404)
    except Bodega.DoesNotExist:
        return Response({"error": "Bodega no encontrada"}, status=404)
    except Exception as e:
        return Response({"error": str(e)}, status=500)
