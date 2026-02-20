"""
Consumidor RabbitMQ: declara cola, QoS y procesa mensajes con el InvoiceProcessor.
Reconecta con backoff si la conexión se cae.
"""
import json
import logging
import time
from typing import Callable, Optional

import pika
from pika import BasicProperties
from pika.channel import Channel
from pika.spec import Basic

from config import settings
from models import FacturaEvent
from processor import InvoiceProcessor

logger = logging.getLogger(__name__)

# Backoff entre reconexiones (segundos); máximo ~2 min
RECONNECT_BASE_DELAY = 5
RECONNECT_MAX_DELAY = 120


def _on_message(
    processor: InvoiceProcessor,
    ch: Channel,
    method: Basic.Deliver,
    properties: BasicProperties,
    body: bytes,
) -> None:
    """Callback por mensaje: deserializa, valida, procesa y hace ack/nack."""
    try:
        payload = json.loads(body)
        event = FacturaEvent(**payload)
        processor.process_message(event)
        ch.basic_ack(delivery_tag=method.delivery_tag)
    except Exception as exc:  # noqa: BLE001
        logger.exception("Error procesando mensaje: %s", exc)
        ch.basic_nack(delivery_tag=method.delivery_tag, requeue=False)


def _consume_once(
    connection: pika.BlockingConnection,
    channel: pika.channel.Channel,
    processor: InvoiceProcessor,
) -> None:
    """Configura callback y arranca el consumo; sale cuando la conexión se cierra o hay error."""
    callback: Callable[..., None] = lambda ch, method, properties, body: _on_message(
        processor, ch, method, properties, body
    )
    channel.basic_consume(queue=settings.queue_name, on_message_callback=callback)
    channel.start_consuming()


def run_consumer(processor: Optional[InvoiceProcessor] = None) -> None:
    """
    Conecta a RabbitMQ, declara la cola, configura QoS y consume mensajes.
    Si la conexión se cae, reconecta con backoff exponencial hasta Ctrl+C.
    """
    proc = processor if processor is not None else InvoiceProcessor()
    delay = RECONNECT_BASE_DELAY
    connection: Optional[pika.BlockingConnection] = None

    while True:
        try:
            params = pika.URLParameters(settings.rabbitmq_url)
            connection = pika.BlockingConnection(params)
            channel = connection.channel()
            channel.queue_declare(queue=settings.queue_name, durable=True)
            channel.basic_qos(prefetch_count=1)
            delay = RECONNECT_BASE_DELAY  # reset tras conexión exitosa
            logger.info("Worker iniciado. Escuchando en cola: %s", settings.queue_name)
            _consume_once(connection, channel, proc)
        except KeyboardInterrupt:
            logger.info("Deteniendo worker...")
            if connection and connection.is_open:
                connection.close()
            raise
        except Exception as exc:
            logger.warning("Conexión RabbitMQ perdida: %s. Reconectando en %s s...", exc, delay)
            if connection and connection.is_open:
                connection.close()
            time.sleep(delay)
            delay = min(delay * 2, RECONNECT_MAX_DELAY)
