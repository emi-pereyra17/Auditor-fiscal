"""
Procesador de eventos de facturas: orquesta IA y persistencia.
Acepta inyección de dependencias para facilitar tests y flexibilidad.
"""
import logging
from typing import Optional

from models import AuditoriaRecord, FacturaEvent
from interfaces import AIServiceProtocol, DatabaseServiceProtocol
from services import AIService, DatabaseService

logger = logging.getLogger(__name__)


class InvoiceProcessor:
    """Orquesta el flujo: evento RabbitMQ -> análisis IA -> guardado en DB."""

    def __init__(
        self,
        ai_service: Optional[AIServiceProtocol] = None,
        db_service: Optional[DatabaseServiceProtocol] = None,
    ) -> None:
        self._ai = ai_service if ai_service is not None else AIService()
        self._db = db_service if db_service is not None else DatabaseService()

    def process_message(self, event: FacturaEvent) -> None:
        """Flujo principal: Evento -> IA -> DB."""
        logger.info("Procesando archivo: %s", event.FileName)

        extracted_data = self._ai.analizar_factura(event.PublicUrl)
        registro_final = AuditoriaRecord(
            **extracted_data.model_dump(),
            url_factura=event.PublicUrl,
        )
        self._db.guardar_registro(registro_final)

        logger.info(
            "Éxito: factura de %s registrada por $%s",
            registro_final.comercio,
            registro_final.total,
        )
