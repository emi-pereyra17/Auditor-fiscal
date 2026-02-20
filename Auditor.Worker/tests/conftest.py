"""
Configuración compartida de pytest.
Asegura que el directorio del Worker esté en sys.path al ejecutar desde cualquier cwd.
"""
import os
import sys

# Raíz del Worker (donde están main.py, config.py, etc.)
_worker_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if _worker_root not in sys.path:
    sys.path.insert(0, _worker_root)
