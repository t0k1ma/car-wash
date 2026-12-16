from rest_framework import status
from rest_framework.exceptions import (
    AuthenticationFailed,
    NotAuthenticated,
    NotFound,
    PermissionDenied,
    ValidationError,
)
from rest_framework.views import exception_handler


def _extract_first_message(detail):
    if isinstance(detail, dict):
        if "detail" in detail:
            return _extract_first_message(detail["detail"])
        for value in detail.values():
            msg = _extract_first_message(value)
            if msg:
                return msg
    elif isinstance(detail, list) and detail:
        return _extract_first_message(detail[0])
    elif detail is not None:
        return str(detail)
    return "Произошла ошибка при обработке запроса."


def custom_exception_handler(exc, context):
    response = exception_handler(exc, context)
    if response is None:
        return response

    if isinstance(exc, ValidationError):
        code = "validation_error"
    elif isinstance(exc, (NotAuthenticated, AuthenticationFailed)):
        code = "authentication_error"
    elif isinstance(exc, PermissionDenied):
        code = "permission_denied"
    elif isinstance(exc, NotFound) or response.status_code == status.HTTP_404_NOT_FOUND:
        code = "not_found"
    else:
        code = f"http_{response.status_code}"

    details = response.data if isinstance(response.data, dict) else {"non_field_errors": response.data}
    response.data = {
        "error": {
            "code": code,
            "message": _extract_first_message(response.data),
            "details": details,
        }
    }
    return response
