# inventario/views_auth.py — FIX PASSWORD TEMPORAL v4.0

import random
import string
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from django.contrib.auth import authenticate
from rest_framework import status
from .serializers_user import UsuarioSerializer
from django.contrib.auth.hashers import make_password
from .models import Usuario, RegistroEvento


# ============================================================
#                        LOGIN
# ============================================================
@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    username = request.data.get("username")
    password = request.data.get("password")

    user = authenticate(username=username, password=password)

    if user is None:
        return Response(
            {"error": "Credenciales inválidas"},
            status=status.HTTP_400_BAD_REQUEST
        )

    refresh = RefreshToken.for_user(user)

    # password_temporal se devuelve como booleano real
    return Response({
        "access": str(refresh.access_token),
        "refresh": str(refresh),
        "rol": user.rol,
        "username": user.username,
        "password_temporal": user.password_temporal,
    })


# ============================================================
#              RECUPERAR CONTRASEÑA VIA CREDENCIAL
# ============================================================
@api_view(['POST'])
@permission_classes([AllowAny])
def recuperar_contrasena(request):
    credencial = request.data.get("credencial")
    motivo = request.data.get("motivo")

    if not credencial or not motivo:
        return Response(
            {"error": "Debe ingresar número de credencial y motivo."},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        user = Usuario.objects.get(credencial=credencial)
    except Usuario.DoesNotExist:
        return Response(
            {"error": "Credencial no encontrada."},
            status=status.HTTP_404_NOT_FOUND
        )

    # Generar contraseña temporal
    nueva_pass = "RECUP-" + "".join(random.choices(string.digits, k=4))

    user.password = make_password(nueva_pass)
    user.password_temporal = True
    user.save()

    RegistroEvento.objects.create(
        descripcion=(
            f"Recuperación de contraseña para usuario {user.username} "
            f"(credencial {credencial}). Motivo: {motivo}"
        ),
        usuario=user
    )

    return Response({
        "mensaje": "Contraseña restablecida con éxito.",
        "contraseña_temporal": nueva_pass
    })


# ============================================================
#                CAMBIAR CONTRASEÑA (POST LOGIN)
# ============================================================
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def cambiar_password(request):
    """
    Cambia la contraseña temporal por una definitiva.
    IMPORTANTE: ahora también genera nuevos tokens JWT para que
    el usuario quede logeado inmediatamente después del cambio.
    """
    nueva_password = request.data.get("nueva_password")

    if not nueva_password:
        return Response(
            {"error": "Debe ingresar la nueva contraseña."},
            status=status.HTTP_400_BAD_REQUEST
        )

    user = request.user

    # Actualizar contraseña y quitar flag temporal
    user.password = make_password(nueva_password)
    user.password_temporal = False
    user.save()

    # Registrar evento
    RegistroEvento.objects.create(
        descripcion=f"El usuario {user.username} cambió su contraseña temporal.",
        usuario=user
    )

    # 🔥 Generar nuevos tokens para que el front pueda logear de inmediato
    refresh = RefreshToken.for_user(user)

    return Response({
        "mensaje": "Contraseña actualizada correctamente.",
        "access": str(refresh.access_token),
        "refresh": str(refresh),
        "rol": user.rol,
        "username": user.username,
        "password_temporal": False,
    })


# ============================================================
#                PERFIL DEL USUARIO
# ============================================================
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def perfil_usuario(request):
    serializer = UsuarioSerializer(request.user)
    return Response(serializer.data)


# ============================================================
#                        LOGOUT
# ============================================================
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_view(request):
    RegistroEvento.objects.create(
        descripcion=f"El usuario {request.user.username} cerró sesión.",
        usuario=request.user
    )
    return Response({"mensaje": "Logout exitoso"})


# ============================================================
#             VALIDAR TOKEN (OPCIONAL)
# ============================================================
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def validar_token(request):
    return Response({"valid": True})
