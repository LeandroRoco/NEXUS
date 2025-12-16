# ============================================
# MODELS.PY — NEXUS PRO v12.0 (VERSIÓN FINAL)
# ============================================
import random
from django.db import models
from django.utils import timezone
from django.contrib.auth.models import AbstractUser
from django.core.exceptions import ValidationError
from django.core.validators import MinValueValidator

# =============================================
#       Credenciales Aleatorioas
# =============================================

def generar_credencial_unica():
    while True:
        numero = random.randint(10000, 99999)  # Rango de 5 dígitos
        from .models import Usuario
        if not Usuario.objects.filter(credencial=numero).exists():
            return numero

# ===================
#       USUARIO
# ===================
class Usuario(AbstractUser):
    ROLES = (
        ('ADMIN', 'Administrador'),
        ('JEFE', 'Jefe de Bodega'),
        ('BODEGUERO', 'Bodeguero'),
    )

    rol = models.CharField(max_length=20, choices=ROLES, default='BODEGUERO')
    credencial = models.PositiveIntegerField(unique=True, blank=True, null=True)
    password_temporal = models.BooleanField(default=False)
    bodega_asignada = models.ForeignKey("Bodega", null=True, blank=True, on_delete=models.SET_NULL, related_name="usuarios_asignados")


    def save(self, *args, **kwargs):
        # Generación automática aleatoria
        if self.credencial is None:
            self.credencial = generar_credencial_unica()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.username} ({self.get_rol_display()})"
    


# ===================
#       BODEGA
# ===================
class Bodega(models.Model):
    nombre = models.CharField(max_length=100, unique=True)
    direccion = models.CharField(max_length=150, blank=True, null=True)

    def __str__(self):
        return self.nombre

    def save(self, *args, **kwargs):
        nuevo = self.pk is None
        super().save(*args, **kwargs)

        # Crear inventario para todos los productos existentes
        if nuevo:
            from .models import Producto, InventarioBodega
            for p in Producto.objects.all():
                InventarioBodega.objects.get_or_create(
                    bodega=self,
                    producto=p,
                    defaults={'cantidad': 0}
                )

# ===================
#      PRODUCTO
# ===================
def generar_codigo_isbn():
    ultimo = Producto.objects.order_by('-id').first()
    numero = (ultimo.id + 1) if ultimo else 1
    return f"ISBN-{str(numero).zfill(3)}"

class Producto(models.Model):
    nombre = models.CharField(max_length=150)
    codigo = models.CharField(max_length=50, unique=True, blank=True, null=True)
    descripcion = models.TextField(blank=True, null=True)
    precio = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    umbral_min = models.PositiveIntegerField(default=5)
    umbral_max = models.PositiveIntegerField(default=100)

    def clean(self):
        if self.umbral_min >= self.umbral_max:
            raise ValidationError("El umbral mínimo debe ser menor que el umbral máximo.")

    def save(self, *args, **kwargs):
        nuevo = self.pk is None

        if not self.codigo:
            self.codigo = generar_codigo_isbn()

        super().save(*args, **kwargs)

        # Inventario inicial en todas las bodegas
        if nuevo:
            from .models import Bodega, InventarioBodega
            for b in Bodega.objects.all():
                InventarioBodega.objects.get_or_create(
                    bodega=b,
                    producto=self,
                    defaults={'cantidad': 0}
                )

    @property
    def stock_total(self):
        from .models import InventarioBodega
        return sum(InventarioBodega.objects.filter(producto=self).values_list('cantidad', flat=True))




# ==========================
#     INVENTARIO BODEGA
# ==========================
class InventarioBodega(models.Model):
    bodega = models.ForeignKey(Bodega, on_delete=models.CASCADE)
    producto = models.ForeignKey(Producto, on_delete=models.CASCADE)
    cantidad = models.PositiveIntegerField(default=0)

    class Meta:
        unique_together = ('bodega', 'producto')

    def clean(self):
        if self.cantidad < 0:
            raise ValidationError("La cantidad no puede ser negativa.")

    def __str__(self):
        return f"{self.bodega} | {self.producto}: {self.cantidad}"

    


# ==========================
#        MOVIMIENTOS
# ==========================
class Movimiento(models.Model):
    TIPO_CHOICES = (
        ('INGRESO', 'Ingreso a bodega'),
        ('SALIDA', 'Salida de bodega'),
        ('TRANSFERENCIA', 'Transferencia entre bodegas'),
        ('AJUSTE', 'Ajuste de stock'),
    )

    tipo = models.CharField(max_length=20, choices=TIPO_CHOICES)
    producto = models.ForeignKey(Producto, on_delete=models.CASCADE)

    origen = models.ForeignKey(
        Bodega, on_delete=models.CASCADE,
        related_name="movimientos_salida",
        null=True, blank=True
    )
    destino = models.ForeignKey(
        Bodega, on_delete=models.CASCADE,
        related_name="movimientos_entrada",
        null=True, blank=True
    )

    cantidad = models.PositiveIntegerField()
    fecha = models.DateTimeField(default=timezone.now)
    usuario = models.ForeignKey(Usuario, on_delete=models.SET_NULL, null=True, blank=True)

    def clean(self):
        # Validaciones de tipos
        if self.tipo == 'INGRESO' and not self.destino:
            raise ValidationError("Los ingresos requieren destino.")
        if self.tipo == 'SALIDA' and not self.origen:
            raise ValidationError("Las salidas requieren origen.")
        if self.tipo == 'TRANSFERENCIA' and (not self.origen or not self.destino):
            raise ValidationError("Transferencias requieren origen y destino.")
        if self.tipo == 'AJUSTE' and (self.origen or self.destino):
            raise ValidationError("Los ajustes no deben tener origen/destino.")

    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)

        # Aplicar movimiento
        if self.tipo == 'INGRESO':
            self._aplicar_ingreso()

        elif self.tipo == 'SALIDA':
            self._aplicar_salida()

        elif self.tipo == 'TRANSFERENCIA':
            self._aplicar_transferencia()

        elif self.tipo == 'AJUSTE':
            pass

    # ======================
    #    MOVIMIENTO LÓGICO
    # ======================

    def _aplicar_ingreso(self):
        inv, _ = InventarioBodega.objects.get_or_create(
            bodega=self.destino, producto=self.producto,
            defaults={'cantidad': 0}
        )
        inv.cantidad += self.cantidad
        inv.save()
        Alerta.verificar_alerta(inv)

        RegistroEvento.objects.create(
            descripcion=f"Ingreso de {self.cantidad} de {self.producto} a {self.destino}",
            usuario=self.usuario,
        )

    def _aplicar_salida(self):
        inv = InventarioBodega.objects.get(
            bodega=self.origen, producto=self.producto
        )
        if inv.cantidad < self.cantidad:
            raise ValidationError("Stock insuficiente")

        inv.cantidad -= self.cantidad
        inv.save()
        Alerta.verificar_alerta(inv)

        RegistroEvento.objects.create(
            descripcion=f"Salida de {self.cantidad} de {self.producto} desde {self.origen}",
            usuario=self.usuario,
        )

    def _aplicar_transferencia(self):
        inv_origen = InventarioBodega.objects.get(
            bodega=self.origen, producto=self.producto
        )
        inv_destino, _ = InventarioBodega.objects.get_or_create(
            bodega=self.destino, producto=self.producto,
            defaults={'cantidad': 0}
        )

        if inv_origen.cantidad < self.cantidad:
            raise ValidationError("Stock insuficiente para transferencia.")

        inv_origen.cantidad -= self.cantidad
        inv_destino.cantidad += self.cantidad

        inv_origen.save()
        inv_destino.save()

        Alerta.verificar_alerta(inv_origen)
        Alerta.verificar_alerta(inv_destino)

        RegistroEvento.objects.create(
            descripcion=f"Transferencia de {self.cantidad} de {self.producto} desde {self.origen} a {self.destino}",
            usuario=self.usuario,
        )

    def __str__(self):
        return f"{self.tipo} {self.cantidad} de {self.producto}"


# ==========================
#          ALERTAS
# ==========================
class Alerta(models.Model):
    TIPO_CHOICES = (
        ('Bajo stock', 'Bajo stock'),
        ('Sobre stock', 'Sobre stock'),
    )

    producto = models.ForeignKey(Producto, on_delete=models.CASCADE)
    bodega = models.ForeignKey(Bodega, on_delete=models.CASCADE)
    tipo = models.CharField(max_length=20, choices=TIPO_CHOICES)
    fecha = models.DateTimeField(default=timezone.now)
    vista = models.BooleanField(default=False)

    class Meta:
        unique_together = ('producto', 'bodega', 'tipo')

    def __str__(self):
        return f"{self.tipo} → {self.producto} en {self.bodega}"

    @staticmethod
    def verificar_alerta(inventario):
        producto = inventario.producto
        bodega = inventario.bodega
        cantidad = inventario.cantidad

        Alerta.objects.filter(producto=producto, bodega=bodega).delete()

        if cantidad <= producto.umbral_min:
            Alerta.objects.create(producto=producto, bodega=bodega, tipo="Bajo stock")

        if cantidad >= producto.umbral_max:
            Alerta.objects.create(producto=producto, bodega=bodega, tipo="Sobre stock")


# ==========================
#     REGISTRO EVENTOS
# ==========================
class RegistroEvento(models.Model):
    descripcion = models.TextField()
    fecha = models.DateTimeField(default=timezone.now)
    usuario = models.ForeignKey(Usuario, on_delete=models.SET_NULL, null=True, blank=True)

    class Meta:
        ordering = ['-fecha']

    def __str__(self):
        return f"{self.fecha.strftime('%d-%m-%Y %H:%M')} → {self.descripcion}"
