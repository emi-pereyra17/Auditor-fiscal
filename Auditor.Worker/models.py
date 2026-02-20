from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, Field, field_validator


class FacturaItem(BaseModel):
    """Un ítem/línea de la factura (varios por factura)."""

    cantidad: Optional[float] = None
    precio_unitario: Optional[float] = None
    descripcion_producto: Optional[str] = None
    codigo_producto: Optional[str] = None
    subtotal: Optional[float] = None


class FacturaEvent(BaseModel):
    """Mensaje recibido desde .NET vía RabbitMQ."""

    FileName: str
    PublicUrl: str
    UploadedAt: datetime


class FacturaData(BaseModel):
    """
    Estructura devuelta por el servicio de IA (Mistral).
    Cubre facturas y tickets de Argentina; todos los campos extra son opcionales.
    """

    # Campos base (requeridos para el flujo actual)
    comercio: str = Field(description="Nombre del comercio o emisor")
    fecha: Optional[str] = Field(default=None, description="Fecha en formato YYYY-MM-DD")
    total: float = Field(description="Monto total")
    impuestos: float = Field(default=0.0, description="Monto de impuestos (IVA, etc.)")
    categoria: str = Field(description="Categoría sugerida del gasto")

    # Comprobante (Argentina)
    tipo_comprobante: Optional[str] = None  # A, B, C, etc.
    letra: Optional[str] = None
    punto_venta: Optional[str] = None
    numero_comprobante: Optional[str] = None
    numero_operacion: Optional[str] = None
    cae: Optional[str] = None
    vencimiento_cae: Optional[str] = None

    # Fechas y hora
    hora: Optional[str] = None
    fecha_emision: Optional[str] = None
    fecha_vencimiento: Optional[str] = None

    # Emisor
    razon_social: Optional[str] = None
    domicilio: Optional[str] = None
    localidad: Optional[str] = None
    provincia: Optional[str] = None
    codigo_postal: Optional[str] = None
    condicion_iva: Optional[str] = None
    cuit: Optional[str] = None
    ingresos_brutos: Optional[str] = None
    inicio_actividad: Optional[str] = None

    # Receptor
    razon_social_receptor: Optional[str] = None
    domicilio_receptor: Optional[str] = None
    cuit_receptor: Optional[str] = None
    condicion_iva_receptor: Optional[str] = None

    # Pago / ticket
    titular: Optional[str] = None
    tipo_pago: Optional[str] = None
    numero_cbu: Optional[str] = None
    numero_tarjeta_enmascarado: Optional[str] = None
    moneda: Optional[str] = None
    importe: Optional[float] = None

    # Detalle / ítems
    condicion_venta: Optional[str] = None
    domicilio_producto_servicio: Optional[str] = None
    cantidad: Optional[float] = None
    precio_unitario: Optional[float] = None
    codigo_producto: Optional[str] = None
    descripcion_producto: Optional[str] = None
    subtotal: Optional[float] = None
    otros_tributos: Optional[float] = None

    # Varios ítems por factura (guardado como JSONB en Supabase)
    items: Optional[List[FacturaItem]] = None

    @field_validator("fecha", "fecha_emision", "fecha_vencimiento", "vencimiento_cae")
    @classmethod
    def validar_fecha(cls, v: Optional[str]) -> Optional[str]:
        if not v:
            return None
        v = str(v).strip()
        if not v:
            return None
        try:
            datetime.strptime(v, "%Y-%m-%d")
        except ValueError:
            return None
        return v


class AuditoriaRecord(FacturaData):
    """DTO final para insertar en Supabase."""

    url_factura: str
    procesado_el: datetime = Field(default_factory=datetime.now)
