import logging
import openpyxl
import re

from django.contrib.auth import get_user_model
from rest_framework import viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from django.utils import timezone
from openpyxl.styles import Font

from .models import (
    Producto, Bodega, InventarioBodega,
    Movimiento, Alerta, RegistroEvento
)
from .serializers import (
    ProductoSerializer, BodegaSerializer, InventarioBodegaSerializer,
    MovimientoSerializer, AlertaSerializer, RegistroEventoSerializer
)
from .permissions import IsAdminJefeOrReadOnly

logger = logging.getLogger(__name__)
User = get_user_model()


# ======================================================
#   🔹🔹 OBTENER STOCK POR PRODUCTO Y BODEGA (NUEVO)
# ======================================================
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def obtener_stock_bodega(request, producto_id, bodega_id):
    try:
        inv = InventarioBodega.objects.get(
            producto_id=producto_id, 
            bodega_id=bodega_id
        )
        return Response({"cantidad": inv.cantidad}, status=200)
    except InventarioBodega.DoesNotExist:
        return Response({"cantidad": 0}, status=200)


# ======================================================
#   PRODUCTO CRUD
# ======================================================
class ProductoViewSet(viewsets.ModelViewSet):
    queryset = Producto.objects.all()
    serializer_class = ProductoSerializer
    permission_classes = [IsAdminJefeOrReadOnly]
    http_method_names = ['get', 'post', 'put', 'patch', 'delete', 'head', 'options']

# ======================================================
#   GENERAR CÓDIGO ISBN AUTOMÁTICO - ✅ CORREGIDO
# ======================================================
def generar_codigo_isbn():
    """
    Genera el siguiente código ISBN basándose en el último código existente,
    no en el último ID (para evitar saltos por eliminaciones)
    """
    # Buscar todos los productos con códigos ISBN válidos
    productos = Producto.objects.filter(codigo__startswith="ISBN-").order_by("-codigo")
    
    if not productos.exists():
        return "ISBN-001"
    
    # Obtener el último código
    ultimo_codigo = productos.first().codigo
    
    try:
        # Extraer el número del código (ejemplo: "ISBN-005" -> 5)
        match = re.search(r'ISBN-(\d+)', ultimo_codigo)
        if match:
            ultimo_numero = int(match.group(1))
            nuevo_numero = ultimo_numero + 1
            return f"ISBN-{nuevo_numero:03d}"
        else:
            # Si no coincide el patrón, empezar desde 001
            return "ISBN-001"
    except Exception as e:
        logger.error(f"Error al generar código ISBN: {e}")
        return "ISBN-001"


# ======================================================
#   CREAR PRODUCTO + STOCK INICIAL
# ======================================================
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def crear_producto(request):
    data = request.data
    logger.info(f"📦 Intentando crear producto con datos: {data}")

    try:
        # -----------------------------
        # VALIDACIONES BÁSICAS
        # -----------------------------
        nombre = data.get("nombre", "").strip()
        if not nombre:
            return Response({
                "error": "Nombre requerido",
                "detalle": "Debe ingresar el nombre del producto."
            }, status=400)

        try:
            precio = float(data.get("precio", 0))
        except:
            return Response({
                "error": "Precio inválido",
                "detalle": "Debe ingresar un valor numérico."
            }, status=400)

        if precio < 0:
            return Response({
                "error": "Precio negativo",
                "detalle": f"Ha ingresado {precio}. El precio debe ser mayor o igual a 0."
            }, status=400)

        try:
            umbral_min = int(data.get("umbral_min", 0))
            umbral_max = int(data.get("umbral_max", 0))
        except:
            return Response({
                "error": "Umbrales inválidos",
                "detalle": "Los umbrales deben ser enteros."
            }, status=400)

        if umbral_min < 0 or umbral_max < 0:
            return Response({
                "error": "Umbrales negativos",
                "detalle": "No pueden ser menores a 0."
            }, status=400)

        if umbral_min > umbral_max:
            return Response({
                "error": "Umbral mínimo mayor al máximo",
                "detalle": f"Mínimo: {umbral_min}, Máximo: {umbral_max}"
            }, status=400)

        # -----------------------------
        # GENERAR CÓDIGO AUTOMÁTICO
        # -----------------------------
        codigo = generar_codigo_isbn()
        logger.info(f"🔢 Código generado automáticamente: {codigo}")

        # -----------------------------
        # CREAR PRODUCTO
        # -----------------------------
        producto = Producto.objects.create(
            nombre=nombre,
            codigo=codigo,
            precio=precio,
            umbral_min=umbral_min,
            umbral_max=umbral_max,
        )

        logger.info(f"✅ Producto creado exitosamente - ID {producto.id}, Código {codigo}")

        # -----------------------------
        # INVENTARIO INICIAL
        # -----------------------------
        bodega_id = data.get("bodega_inicial")
        cantidad_ini = data.get("cantidad_inicial")

        if bodega_id and cantidad_ini not in ("", None):
            try:
                cantidad_ini = int(cantidad_ini)
            except:
                producto.delete()
                return Response({
                    "error": "Cantidad inicial inválida",
                    "detalle": "Debe ser un número entero."
                }, status=400)

            if cantidad_ini < 0:
                producto.delete()
                return Response({
                    "error": "Cantidad inicial negativa",
                    "detalle": "No puede ingresar valores menores que 0."
                }, status=400)

            try:
                bodega = Bodega.objects.get(id=bodega_id)
            except:
                producto.delete()
                return Response({
                    "error": "Bodega no encontrada",
                    "detalle": f"No existe una bodega con ID {bodega_id}"
                }, status=400)

            inv, creado = InventarioBodega.objects.get_or_create(
                producto=producto,
                bodega=bodega,
                defaults={"cantidad": 0}
            )

            inv.cantidad = cantidad_ini
            inv.save()

            if cantidad_ini > 0:
                Movimiento.objects.create(
                    tipo="INGRESO",
                    producto=producto,
                    destino=bodega,
                    cantidad=cantidad_ini,
                    usuario=request.user
                )

            Alerta.verificar_alerta(inv)

        return Response({
            "message": "Producto creado correctamente",
            "id": producto.id,
            "nombre": producto.nombre,
            "codigo": producto.codigo
        }, status=201)

    except Exception as e:
        logger.exception("❌ Error inesperado al crear producto")
        return Response({
            "error": "Error inesperado",
            "detalle": str(e)
        }, status=500)


# ======================================================
#   RESTO DE LAS FUNCIONES (SIN CAMBIOS)
# ======================================================

class BodegaViewSet(viewsets.ModelViewSet):
    queryset = Bodega.objects.all()
    serializer_class = BodegaSerializer
    permission_classes = [IsAdminJefeOrReadOnly]


class InventarioViewSet(viewsets.ModelViewSet):
    queryset = InventarioBodega.objects.select_related("producto", "bodega")
    serializer_class = InventarioBodegaSerializer
    permission_classes = [IsAuthenticated]


class MovimientoViewSet(viewsets.ModelViewSet):
    queryset = Movimiento.objects.all().order_by("-fecha")
    serializer_class = MovimientoSerializer
    permission_classes = [IsAuthenticated]


class AlertaViewSet(viewsets.ModelViewSet):
    queryset = Alerta.objects.all()
    serializer_class = AlertaSerializer
    permission_classes = [IsAuthenticated]


class RegistroEventoViewSet(viewsets.ModelViewSet):
    queryset = RegistroEvento.objects.all()
    serializer_class = RegistroEventoSerializer
    permission_classes = [IsAuthenticated]


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def inventario_global(request):
    productos = {p.id: p for p in Producto.objects.all()}
    bodegas = list(Bodega.objects.all())
    inventarios = InventarioBodega.objects.select_related("producto", "bodega")

    mapa = {}

    for inv in inventarios:
        pid = inv.producto_id
        bid = inv.bodega_id

        if pid not in mapa:
            mapa[pid] = {
                "producto": productos[pid],
                "stock_total": 0,
                "stock_por_bodega": {b.id: 0 for b in bodegas},
            }

        mapa[pid]["stock_por_bodega"][bid] = inv.cantidad
        mapa[pid]["stock_total"] += inv.cantidad

    respuesta = []

    for pid, data in mapa.items():
        p = data["producto"]

        respuesta.append({
            "producto": {
                "id": p.id,
                "nombre": p.nombre,
                "codigo": p.codigo,
                "umbral_min": p.umbral_min,
                "umbral_max": p.umbral_max,
            },
            "stock_total": data["stock_total"],
            "stock_por_bodega": [
                {
                    "bodega_id": b.id,
                    "bodega_nombre": b.nombre,
                    "cantidad": data["stock_por_bodega"][b.id],
                }
                for b in bodegas
            ]
        })

    return Response(respuesta)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def inventario_por_bodega(request, bodega_id):
    try:
        bodega = Bodega.objects.get(id=bodega_id)
    except Bodega.DoesNotExist:
        return Response({
            "error": "Bodega no encontrada",
            "detalle": f"No existe una bodega con ID {bodega_id} en el sistema."
        }, status=404)

    inventarios = InventarioBodega.objects.filter(bodega=bodega).select_related("producto")

    items = []
    total_stock = 0

    for inv in inventarios:
        total_stock += inv.cantidad
        p = inv.producto

        items.append({
            "id": inv.id,
            "cantidad": inv.cantidad,
            "producto": {
                "id": p.id,
                "nombre": p.nombre,
                "codigo": p.codigo,
                "umbral_min": p.umbral_min,
                "umbral_max": p.umbral_max,
            }
        })

    return Response({
        "bodega": {
            "id": bodega.id,
            "nombre": bodega.nombre,
            "direccion": bodega.direccion,
        },
        "total_stock": total_stock,
        "items": items,
    })


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def inventario_bodeguero(request):
    user = request.user

    if not hasattr(user, "bodega_asignada") or user.bodega_asignada is None:
        return Response({
            "error": "Sin bodega asignada",
            "detalle": "Tu usuario no tiene una bodega asignada. Contacta al administrador para que te asigne una bodega."
        }, status=400)

    return inventario_por_bodega(request, user.bodega_asignada.id)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def producto_stock_detallado(request, producto_id):
    try:
        producto = Producto.objects.get(id=producto_id)
    except Producto.DoesNotExist:
        return Response({
            "error": "Producto no encontrado",
            "detalle": f"No existe un producto con ID {producto_id} en el sistema."
        }, status=404)

    inventarios = InventarioBodega.objects.filter(producto=producto).select_related("bodega")

    stock_por_bodega = [
        {
            "bodega_id": inv.bodega.id,
            "bodega_nombre": inv.bodega.nombre,
            "cantidad": inv.cantidad,
        }
        for inv in inventarios
    ]

    total = sum(inv.cantidad for inv in inventarios)

    return Response({
        "id": producto.id,
        "nombre": producto.nombre,
        "codigo": producto.codigo,
        "precio": float(producto.precio),
        "umbral_min": producto.umbral_min,
        "umbral_max": producto.umbral_max,
        "stock_total": total,
        "bodegas": stock_por_bodega,
    })


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def ajustar_stock(request):
    try:
        producto_id = request.data.get("producto_id")
        bodega_id = request.data.get("bodega_id")
        nuevo_stock = request.data.get("nuevo_stock")

        logger.info(f"🔧 Ajustando stock - Producto: {producto_id}, Bodega: {bodega_id}, Nuevo: {nuevo_stock}")

        if not producto_id:
            return Response({
                "error": "Producto no especificado",
                "detalle": "Debe seleccionar un producto para ajustar su stock."
            }, status=400)
            
        if not bodega_id:
            return Response({
                "error": "Bodega no especificada",
                "detalle": "Debe seleccionar una bodega para ajustar el stock."
            }, status=400)
            
        if nuevo_stock in ("", None):
            return Response({
                "error": "Stock nuevo no especificado",
                "detalle": "Debe ingresar el nuevo valor de stock para esta bodega."
            }, status=400)

        try:
            nuevo_stock = int(nuevo_stock)
        except (ValueError, TypeError):
            return Response({
                "error": "Stock inválido",
                "detalle": f"Ha ingresado '{nuevo_stock}'. El stock debe ser un número entero (ejemplo: 50)."
            }, status=400)

        if nuevo_stock < 0:
            return Response({
                "error": "El stock no puede ser negativo",
                "detalle": f"Ha ingresado {nuevo_stock}. El stock debe ser 0 o mayor."
            }, status=400)

        try:
            producto = Producto.objects.get(id=producto_id)
        except Producto.DoesNotExist:
            return Response({
                "error": "Producto no encontrado",
                "detalle": f"El producto con ID {producto_id} no existe en el sistema."
            }, status=404)

        try:
            bodega = Bodega.objects.get(id=bodega_id)
        except Bodega.DoesNotExist:
            return Response({
                "error": "Bodega no encontrada",
                "detalle": f"La bodega con ID {bodega_id} no existe en el sistema."
            }, status=404)

        inventario, _ = InventarioBodega.objects.get_or_create(
            producto=producto,
            bodega=bodega,
            defaults={"cantidad": 0}
        )

        anterior = inventario.cantidad
        diferencia = nuevo_stock - anterior

        if diferencia == 0:
            return Response({
                "mensaje": "Sin cambios",
                "detalle": f"El stock ya es {nuevo_stock} unidades. No se realizó ningún ajuste."
            }, status=200)

        inventario.cantidad = nuevo_stock
        inventario.save()

        logger.info(f"✅ Stock ajustado: {anterior} → {nuevo_stock} (diferencia: {diferencia:+})")

        Movimiento.objects.create(
            tipo="AJUSTE",
            producto=producto,
            origen=None,
            destino=None,
            cantidad=abs(diferencia),
            usuario=request.user
        )

        RegistroEvento.objects.create(
            descripcion=f"Ajuste en {bodega.nombre}: {producto.nombre} {anterior} → {nuevo_stock} ({diferencia:+} unidades)",
            usuario=request.user
        )

        Alerta.verificar_alerta(inventario)

        return Response({
            "mensaje": "Stock ajustado exitosamente",
            "producto": producto.nombre,
            "bodega": bodega.nombre,
            "stock_anterior": anterior,
            "nuevo_stock": nuevo_stock,
            "diferencia": f"{diferencia:+} unidades"
        }, status=200)

    except Exception as e:
        logger.exception("❌ Error en ajustar_stock")
        return Response({
            "error": "Error al ajustar stock",
            "detalle": f"Ha ocurrido un error inesperado: {str(e)}. Contacte al administrador."
        }, status=500)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def agregar_stock(request):
    try:
        producto_id = request.data.get("producto_id")
        bodega_id = request.data.get("bodega_id")
        cantidad = request.data.get("cantidad")

        logger.info(f"📦 Agregando stock - Producto: {producto_id}, Bodega: {bodega_id}, Cantidad: {cantidad}")

        if not producto_id:
            return Response({
                "error": "Producto no especificado",
                "detalle": "Debe seleccionar un producto para agregar stock."
            }, status=400)
            
        if not bodega_id:
            return Response({
                "error": "Bodega no especificada",
                "detalle": "Debe seleccionar una bodega de destino."
            }, status=400)

        try:
            cantidad = int(cantidad)
        except (ValueError, TypeError):
            return Response({
                "error": "Cantidad inválida",
                "detalle": f"Ha ingresado '{cantidad}'. La cantidad debe ser un número entero (ejemplo: 50)."
            }, status=400)

        if cantidad <= 0:
            return Response({
                "error": "Cantidad debe ser mayor a 0",
                "detalle": f"Ha ingresado {cantidad}. Para agregar stock, la cantidad debe ser al menos 1."
            }, status=400)

        try:
            producto = Producto.objects.get(id=producto_id)
        except Producto.DoesNotExist:
            return Response({
                "error": "Producto no encontrado",
                "detalle": f"El producto con ID {producto_id} no existe en el sistema."
            }, status=404)

        try:
            bodega = Bodega.objects.get(id=bodega_id)
        except Bodega.DoesNotExist:
            return Response({
                "error": "Bodega no encontrada",
                "detalle": f"La bodega con ID {bodega_id} no existe en el sistema."
            }, status=404)

        inv, creado = InventarioBodega.objects.get_or_create(
            producto=producto,
            bodega=bodega,
            defaults={"cantidad": 0}
        )

        anterior = inv.cantidad
        inv.cantidad += cantidad
        inv.save()

        logger.info(f"✅ Stock agregado: {anterior} + {cantidad} = {inv.cantidad} en '{bodega.nombre}'")

        Movimiento.objects.create(
            tipo="INGRESO",
            producto=producto,
            origen=None,
            destino=bodega,
            cantidad=cantidad,
            usuario=request.user
        )

        Alerta.verificar_alerta(inv)

        return Response({
            "mensaje": "Stock agregado exitosamente",
            "producto": producto.nombre,
            "bodega": bodega.nombre,
            "stock_anterior": anterior,
            "cantidad_agregada": cantidad,
            "nuevo_stock": inv.cantidad
        }, status=200)

    except Exception as e:
        logger.exception("❌ Error en agregar_stock")
        return Response({
            "error": "Error al agregar stock",
            "detalle": f"Ha ocurrido un error inesperado: {str(e)}. Contacte al administrador."
        }, status=500)


class TransferenciaView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            producto_id = request.data.get("producto")
            origen_id = request.data.get("bodega_origen")
            destino_id = request.data.get("bodega_destino")
            cantidad = request.data.get("cantidad", 0)

            try:
                cantidad = int(cantidad)
            except (ValueError, TypeError):
                return Response({
                    "error": "Cantidad inválida",
                    "detalle": f"Ha ingresado '{cantidad}'. La cantidad debe ser un número entero."
                }, status=400)

            if origen_id == destino_id:
                return Response({
                    "error": "Origen y destino son iguales",
                    "detalle": "La bodega de origen debe ser diferente a la bodega de destino."
                }, status=400)

            if cantidad <= 0:
                return Response({
                    "error": "Cantidad inválida",
                    "detalle": f"Ha ingresado {cantidad}. La cantidad a transferir debe ser mayor a 0."
                }, status=400)

            try:
                origen_inv = InventarioBodega.objects.get(producto_id=producto_id, bodega_id=origen_id)
            except InventarioBodega.DoesNotExist:
                return Response({
                    "error": "Producto no disponible en bodega origen",
                    "detalle": "El producto no tiene stock en la bodega de origen seleccionada."
                }, status=404)

            try:
                destino_inv = InventarioBodega.objects.get(producto_id=producto_id, bodega_id=destino_id)
            except InventarioBodega.DoesNotExist:
                return Response({
                    "error": "Producto no disponible en bodega destino",
                    "detalle": "El producto no está registrado en la bodega de destino."
                }, status=404)

            if origen_inv.cantidad < cantidad:
                return Response({
                    "error": "Stock insuficiente",
                    "detalle": f"La bodega origen solo tiene {origen_inv.cantidad} unidades disponibles. No se pueden transferir {cantidad} unidades."
                }, status=400)

            origen_inv.cantidad -= cantidad
            destino_inv.cantidad += cantidad

            origen_inv.save()
            destino_inv.save()

            Movimiento.objects.create(
                tipo="TRANSFERENCIA",
                producto_id=producto_id,
                origen_id=origen_id,
                destino_id=destino_id,
                cantidad=cantidad,
                usuario=request.user
            )

            Alerta.verificar_alerta(origen_inv)
            Alerta.verificar_alerta(destino_inv)

            producto = origen_inv.producto
            bodega_origen = origen_inv.bodega
            bodega_destino = destino_inv.bodega

            return Response({
                "mensaje": "Transferencia realizada exitosamente",
                "producto": producto.nombre,
                "cantidad": cantidad,
                "origen": {
                    "bodega": bodega_origen.nombre,
                    "stock_restante": origen_inv.cantidad
                },
                "destino": {
                    "bodega": bodega_destino.nombre,
                    "stock_actual": destino_inv.cantidad
                }
            }, status=200)

        except Exception as e:
            logger.exception("❌ Error en transferencia")
            return Response({
                "error": "Error en transferencia",
                "detalle": f"Ha ocurrido un error inesperado: {str(e)}. Contacte al administrador."
            }, status=500)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def historial_transferencias(request):
    movimientos = Movimiento.objects.filter(tipo="TRANSFERENCIA").order_by("-fecha")

    data = [
        {
            "id": m.id,
            "producto": m.producto.nombre,
            "origen": m.origen.nombre if m.origen else "—",
            "destino": m.destino.nombre if m.destino else "—",
            "cantidad": m.cantidad,
            "fecha": m.fecha,
            "usuario": m.usuario.username if m.usuario else None,
        }
        for m in movimientos
    ]

    return Response(data)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def alertas_recientes(request):
    alerts = Alerta.objects.all().order_by("-fecha")[:20]

    data = [
        {
            "id": a.id,
            "tipo": a.tipo,
            "producto": a.producto.nombre,
            "bodega": a.bodega.nombre,
            "fecha": a.fecha.strftime("%d-%m-%Y %H:%M"),
        }
        for a in alerts
    ]

    return Response(data)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def exportar_inventario_excel(request):
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "Inventario"

    headers = ["Producto", "Código", "Bodega", "Cantidad", "Fecha Exportación"]
    ws.append(headers)

    for col in range(1, len(headers) + 1):
        ws.cell(row=1, column=col).font = Font(bold=True)

    inventario = InventarioBodega.objects.select_related("producto", "bodega")

    for item in inventario:
        ws.append([
            item.producto.nombre,
            item.producto.codigo,
            item.bodega.nombre,
            item.cantidad,
            timezone.now().strftime("%d-%m-%Y %H:%M")
        ])

    response = HttpResponse(
        content_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    )
    response["Content-Disposition"] = 'attachment; filename="inventario.xlsx"'
    wb.save(response)

    return response


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def exportar_reportes_excel(request):
    wb = openpyxl.Workbook()

    ws_mov = wb.active
    ws_mov.title = "Movimientos"

    headers_mov = ["Fecha", "Producto", "Tipo", "Origen", "Destino", "Cantidad", "Usuario"]
    ws_mov.append(headers_mov)

    for col in range(1, len(headers_mov) + 1):
        ws_mov.cell(row=1, column=col).font = Font(bold=True)

    movimientos = Movimiento.objects.all()

    for m in movimientos:
        ws_mov.append([
            m.fecha.strftime("%d-%m-%Y %H:%M"),
            m.producto.nombre,
            m.tipo,
            m.origen.nombre if m.origen else "—",
            m.destino.nombre if m.destino else "—",
            m.cantidad,
            m.usuario.username if m.usuario else "Sistema",
        ])

    ws_adj = wb.create_sheet("Ajustes")
    headers_adj = ["Fecha", "Descripción", "Usuario"]
    ws_adj.append(headers_adj)

    for col in range(1, len(headers_adj) + 1):
        ws_adj.cell(row=1, column=col).font = Font(bold=True)

    ajustes = RegistroEvento.objects.all()

    for a in ajustes:
        ws_adj.append([
            a.fecha.strftime("%d-%m-%Y %H:%M"),
            a.descripcion,
            a.usuario.username if a.usuario else "Sistema"
        ])

    response = HttpResponse(
        content_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    )
    response["Content-Disposition"] = 'attachment; filename="reportes_nexus.xlsx"'
    wb.save(response)

    return response


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def dashboard_stats(request):
    inventarios = InventarioBodega.objects.select_related("producto", "bodega")
    inventario_dict = {}

    for inv in inventarios:
        pid = inv.producto.id

        if pid not in inventario_dict:
            inventario_dict[pid] = {
                "producto": {
                    "id": inv.producto.id,
                    "nombre": inv.producto.nombre,
                    "codigo": inv.producto.codigo,
                    "umbral_min": inv.producto.umbral_min,
                    "umbral_max": inv.producto.umbral_max,
                },
                "stock_total": 0,
            }

        inventario_dict[pid]["stock_total"] += inv.cantidad

    movimientos = Movimiento.objects.order_by("fecha")
    alertas = Alerta.objects.order_by("-fecha")[:20]

    return Response({
        "inventario": list(inventario_dict.values()),
        "movimientos": [
            {"fecha": m.fecha.isoformat(), "tipo": m.tipo, "cantidad": m.cantidad}
            for m in movimientos
        ],
        "alertas": [
            {
                "fecha": a.fecha.isoformat(),
                "tipo": a.tipo,
                "producto": a.producto.nombre,
                "bodega": a.bodega.nombre,
            }
            for a in alertas
        ],
    })


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def crear_movimiento_ajuste(request):
    try:
        ajustes = request.data.get("ajustes", [])
        motivo = request.data.get("motivo", "")

        if not ajustes:
            return Response({
                "error": "No hay ajustes para procesar",
                "detalle": "Debe especificar al menos un ajuste de stock."
            }, status=400)

        for item in ajustes:
            try:
                inv = InventarioBodega.objects.get(id=item["inventario_id"])
            except InventarioBodega.DoesNotExist:
                return Response({
                    "error": "Inventario no encontrado",
                    "detalle": f"No se encontró el inventario con ID {item.get('inventario_id')}."
                }, status=404)

            try:
                nueva_cantidad = int(item["nueva_cantidad"])
            except (ValueError, TypeError, KeyError):
                return Response({
                    "error": "Cantidad inválida",
                    "detalle": f"La nueva cantidad debe ser un número entero válido."
                }, status=400)

            if nueva_cantidad < 0:
                return Response({
                    "error": "Cantidad negativa",
                    "detalle": f"La cantidad no puede ser negativa. Ingresó: {nueva_cantidad}"
                }, status=400)

            cambio = nueva_cantidad - inv.cantidad

            if cambio != 0:
                Movimiento.objects.create(
                    tipo="AJUSTE",
                    producto=inv.producto,
                    origen=None,
                    destino=None,
                    cantidad=abs(cambio),
                    usuario=request.user
                )

                inv.cantidad = nueva_cantidad
                inv.save()

                Alerta.verificar_alerta(inv)

                RegistroEvento.objects.create(
                    descripcion=f"Ajuste: {inv.producto.nombre} ({cambio:+}) en {inv.bodega.nombre} — {motivo}",
                    usuario=request.user
                )

        return Response({
            "mensaje": "Ajustes aplicados exitosamente",
            "total_ajustes": len(ajustes)
        }, status=200)

    except Exception as e:
        logger.exception("❌ Error en crear_movimiento_ajuste")
        return Response({
            "error": "Error al aplicar ajustes",
            "detalle": f"Ha ocurrido un error inesperado: {str(e)}. Contacte al administrador."
        }, status=500)


# ======================================================
#   REPORTES DE MOVIMIENTOS
# ======================================================
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def reportes_movimientos(request):
    movimientos = Movimiento.objects.all().order_by("-fecha")
    ajustes = RegistroEvento.objects.all().order_by("-fecha")

    return Response({
        "movimientos": [
            {
                "id": m.id,
                "fecha": m.fecha.strftime("%d-%m-%Y %H:%M"),
                "producto": m.producto.nombre,
                "tipo": m.tipo,
                "origen": m.origen.nombre if m.origen else "—",
                "destino": m.destino.nombre if m.destino else "—",
                "cantidad": m.cantidad,
                "usuario": m.usuario.username if m.usuario else "Sistema"
            }
            for m in movimientos
        ],
        "ajustes_stock": [
            {
                "id": a.id,
                "fecha": a.fecha.strftime("%d-%m-%Y %H:%M"),
                "descripcion": a.descripcion,
                "usuario": a.usuario.username if a.usuario else "Sistema"
            }
            for a in ajustes
        ]
    })