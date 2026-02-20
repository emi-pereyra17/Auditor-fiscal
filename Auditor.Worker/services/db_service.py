"""
Servicio de persistencia en Supabase para registros de auditoría.
"""
import logging
from typing import Any

from supabase import Client, create_client

from config import settings
from models import AuditoriaRecord

logger = logging.getLogger(__name__)


class DatabaseService:
    """Cliente Supabase para la tabla auditoria_facturas."""

    TABLE_NAME = "auditoria_facturas"

    def __init__(self) -> None:
        self._client: Client = create_client(
            settings.supabase_url,
            settings.supabase_key,
        )

    def guardar_registro(self, registro: AuditoriaRecord) -> Any:
        """
        Inserta el registro en Supabase. Serializa fechas con model_dump(mode='json').
        Si ya existe un registro con la misma url_factura (UNIQUE), se considera éxito (idempotencia).
        """
        try:
            data = registro.model_dump(mode="json")
            items = data.get("items")
            if items and len(items) == 1:
                # Un solo ítem: usar las columnas de nivel factura y no guardar en JSONB
                uno = items[0]
                data["cantidad"] = uno.get("cantidad")
                data["precio_unitario"] = uno.get("precio_unitario")
                data["descripcion_producto"] = uno.get("descripcion_producto")
                data["codigo_producto"] = uno.get("codigo_producto")
                data["subtotal"] = uno.get("subtotal")
                data["items"] = []
            elif items and len(items) > 1:
                # Varios ítems: usar solo JSONB; dejar columnas de un ítem en null
                data["cantidad"] = None
                data["precio_unitario"] = None
                data["descripcion_producto"] = None
                data["codigo_producto"] = None
                data["subtotal"] = None
            if data.get("items") is None:
                data["items"] = []
            response = self._client.table(self.TABLE_NAME).insert(data).execute()
            logger.debug("Registro guardado: %s", registro.comercio)
            return response
        except Exception as exc:
            msg = str(exc).lower()
            if "23505" in msg or "duplicate" in msg or "unique" in msg:
                logger.info(
                    "Registro ya existía (url_factura duplicada), omitiendo: %s",
                    registro.url_factura[:50],
                )
                return None
            logger.exception("Error guardando en Supabase: %s", exc)
            raise
