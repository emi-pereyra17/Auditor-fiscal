"""
Tests unitarios del InvoiceProcessor.
Verifican que, dado un evento, se llama a la IA con la URL correcta y se guarda el registro.
"""
from datetime import datetime
from unittest.mock import MagicMock

import pytest

from models import FacturaData, FacturaEvent
from processor import InvoiceProcessor


@pytest.fixture
def sample_event() -> FacturaEvent:
    """Evento de factura como el que envía la API .NET vía RabbitMQ."""
    return FacturaEvent(
        FileName="factura-ejemplo.jpg",
        PublicUrl="https://storage.supabase.co/.../factura-ejemplo.jpg",
        UploadedAt=datetime(2025, 2, 7, 12, 0, 0),
    )


@pytest.fixture
def sample_factura_data() -> FacturaData:
    """Datos que devolvería el servicio de IA para el evento de prueba."""
    return FacturaData(
        comercio="Supermercado Test",
        fecha="2025-02-07",
        total=1500.50,
        impuestos=195.50,
        categoria="Alimentación",
    )


def test_process_message_calls_ai_service_with_public_url(
    sample_event: FacturaEvent,
    sample_factura_data: FacturaData,
) -> None:
    """El procesador debe llamar a analizar_factura con event.PublicUrl."""
    mock_ai = MagicMock()
    mock_ai.analizar_factura.return_value = sample_factura_data
    mock_db = MagicMock()

    processor = InvoiceProcessor(ai_service=mock_ai, db_service=mock_db)
    processor.process_message(sample_event)

    mock_ai.analizar_factura.assert_called_once_with(sample_event.PublicUrl)


def test_process_message_calls_db_service_with_auditoria_record(
    sample_event: FacturaEvent,
    sample_factura_data: FacturaData,
) -> None:
    """El procesador debe llamar a guardar_registro con un AuditoriaRecord que incluye url_factura."""
    mock_ai = MagicMock()
    mock_ai.analizar_factura.return_value = sample_factura_data
    mock_db = MagicMock()

    processor = InvoiceProcessor(ai_service=mock_ai, db_service=mock_db)
    processor.process_message(sample_event)

    mock_db.guardar_registro.assert_called_once()
    call_args = mock_db.guardar_registro.call_args
    registro = call_args[0][0]
    assert registro.url_factura == sample_event.PublicUrl
    assert registro.comercio == sample_factura_data.comercio
    assert registro.total == sample_factura_data.total
    assert registro.categoria == sample_factura_data.categoria
