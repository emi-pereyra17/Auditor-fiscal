"""
Punto de entrada del worker: configura logging y arranca el consumidor RabbitMQ.
Ejecutar desde la raíz del proyecto: python -m Auditor.Worker.main (o python main.py)
"""
import logging
import os
import sys

# Asegurar que el directorio del worker está en el path (antes de imports locales)
_worker_dir = os.path.dirname(os.path.abspath(__file__))
if _worker_dir not in sys.path:
    sys.path.insert(0, _worker_dir)

from config import settings
from consumer import run_consumer


def _setup_logging() -> None:
    level = getattr(logging, os.getenv("LOG_LEVEL", "INFO").upper(), logging.INFO)
    logging.basicConfig(
        level=level,
        format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S",
    )


def main() -> None:
    _setup_logging()
    logger = logging.getLogger(__name__)
    try:
        run_consumer()
    except KeyboardInterrupt:
        logger.info("Deteniendo worker...")
        sys.exit(0)
    except Exception as exc:
        logger.exception("Error fatal de conexión: %s", exc)
        sys.exit(1)


if __name__ == "__main__":
    main()
