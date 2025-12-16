from django.utils.timezone import localtime
from datetime import datetime

def convert_datetimes(obj):
    if isinstance(obj, dict):
        return {key: convert_datetimes(value) for key, value in obj.items()}

    elif isinstance(obj, list):
        return [convert_datetimes(item) for item in obj]

    elif isinstance(obj, datetime):
        # Convertir a hora local Chile
        return localtime(obj).strftime("%d-%m-%Y %H:%M")

    return obj


class LocalTimeMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        response = self.get_response(request)

        try:
            if hasattr(response, "data") and response.data:
                response.data = convert_datetimes(response.data)
        except:
            pass

        return response
