"""
Protocolos (interfaces) para inyección de dependencias y testing.
Permite sustituir AIService y DatabaseService por mocks sin cambiar el procesador.
"""
from typing import Protocol

from models import AuditoriaRecord, FacturaData


class AIServiceProtocol(Protocol):
    """Contrato para el servicio de análisis con IA."""

    def analizar_factura(self, url_imagen: str) -> FacturaData:
        ...


class DatabaseServiceProtocol(Protocol):
    """Contrato para el servicio de persistencia."""

    def guardar_registro(self, registro: AuditoriaRecord) -> None:
        ...
