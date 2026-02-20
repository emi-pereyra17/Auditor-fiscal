"""
Servicio de análisis de facturas y tickets con Mistral AI (visión + razonamiento).
Pensado para comprobantes de Argentina. Flujo: imagen -> Pixtral (OCR) -> razonamiento (corrección).
"""
import json
import logging
import time
from typing import Any, Callable, Dict, Optional, TypeVar

from mistralai import Mistral

from config import settings
from models import FacturaData

logger = logging.getLogger(__name__)

T = TypeVar("T")


def _with_retry(func: Callable[[], T], operation_name: str) -> T:
    """Ejecuta func hasta mistral_max_retries veces con backoff exponencial (1s, 2s, ...)."""
    last_exc: Exception = None  # type: ignore[assignment]
    for attempt in range(settings.mistral_max_retries + 1):
        try:
            return func()
        except Exception as exc:
            last_exc = exc
            if attempt < settings.mistral_max_retries:
                delay = 2**attempt
                logger.warning(
                    "%s falló (intento %s/%s): %s. Reintento en %s s...",
                    operation_name,
                    attempt + 1,
                    settings.mistral_max_retries + 1,
                    exc,
                    delay,
                )
                time.sleep(delay)
    raise last_exc

# Paso 1: extracción desde imagen (modelo multimodal) — Argentina + lógica forense
VISION_SYSTEM_PROMPT = """
Eres un Auditor Contable Forense experto en facturas y tickets de ARGENTINA.
Analiza la imagen (factura, ticket, comprobante) y extrae todos los datos que aparezcan en un JSON.

CONTEXTO ARGENTINA:
- Comprobantes: Factura A/B/C, ticket, recibo. Campos típicos: tipo_comprobante, letra, punto_venta, numero_comprobante, CAE, vencimiento_cae.
- Emisor/receptor: razón social, domicilio, localidad, provincia, CUIT, condición frente al IVA (Monotributo, Responsable Inscripto, etc.), ingresos brutos, inicio de actividad.
- Pagos (tickets): titular, tipo_pago, numero_cbu, numero_tarjeta_enmascarado, moneda (ARS/USD), importe, numero_operacion.
- Ítems: condicion_venta (Contado, Cta cte), descripción, cantidad, precio_unitario, codigo_producto, subtotal, total, impuestos, otros_tributos.
- Si la factura tiene VARIAS LÍNEAS o ítems, devuélvelos en un array "items": [ { "cantidad", "precio_unitario", "descripcion_producto", "codigo_producto", "subtotal" }, ... ]. Puedes seguir poniendo en el nivel raíz cantidad, precio_unitario, descripcion_producto, subtotal del primer ítem o del resumen.
- Fechas: siempre YYYY-MM-DD cuando sea fecha; hora en formato HH:MM o texto si aplica.

REGLAS DE INTELIGENCIA Y LÓGICA FORENSE:
1. **SEMÁNTICA**: Corrige textos según contexto (ej: errores de OCR en nombres, direcciones).
2. **LEY DEL TOTAL**: Identifica primero el TOTAL A PAGAR. Si hay subtotales e ítems, la suma debe cuadrar; si no coincide, ajusta dígitos ambiguos (ej: 7 vs 1 vs 4 en manuscritos) para que la matemática cierre.
3. **FIDELIDAD AL TOTAL**: El campo 'total' debe ser el monto final que se paga según la imagen.
4. **DÍGITOS DIFÍCILES**: En cantidades y precios, valida línea por línea: cantidad * precio_unitario ≈ subtotal de línea. Si no cuadra, corrige el dígito mal leído.
5. **DESCRIPCIONES LARGAS**: Si una línea tiene solo descripción y subtotal 0, puede ser continuación del ítem anterior; asígnala al producto anterior si tiene sentido.

CAMPOS OBLIGATORIOS EN TU RESPUESTA (rellena con null si no aplica):
- comercio (nombre del comercio/emisor), total (número), categoria (una de: Alimentación, Transporte, Oficina, Servicios, Ocio, Otros).
- fecha en YYYY-MM-DD o null; impuestos número o 0.

PRIORIDAD ALTA (extraer siempre que figuren en el comprobante; nunca inventar):
- razon_social y cuit del emisor/proveedor: son esenciales para el Libro IVA. Si la factura tiene "Razón Social", "CUIT", "Emisor" o similar, extrae el valor. No devuelvas null si el texto está visible.
- tipo_comprobante: en facturas fiscales debe ser "A", "B" o "C" según corresponda (inferir de la letra o del texto "Factura A/B/C"). Solo usa "Otro" para tickets, recibos o comprobantes sin tipo fiscal.
- punto_venta y numero_comprobante: en facturas con CAE o letra A/B/C suelen aparecer como "Punto de Venta" y "Número" o "Nº Comp.", a veces en formato 0001-00000138. Extrae exactamente como aparecen, conservando los ceros a la izquierda (ej: "0001", "00000138"). Si aparecen juntos tipo 0001-00000138, devuelve punto_venta="0001" y numero_comprobante="00000138". No devuelvas 0 si están impresos; no los conviertas a número sin ceros.

CAMPOS OPCIONALES (incluye solo si aparecen en la imagen; usa null si no):
numero_operacion, cae, vencimiento_cae, hora, fecha_emision, fecha_vencimiento, domicilio, localidad, provincia, codigo_postal, condicion_iva, ingresos_brutos, inicio_actividad, razon_social_receptor, domicilio_receptor, cuit_receptor, condicion_iva_receptor, titular, tipo_pago, numero_cbu, numero_tarjeta_enmascarado, moneda, importe, condicion_venta, domicilio_producto_servicio, cantidad, precio_unitario, codigo_producto, descripcion_producto, subtotal, otros_tributos.
- "items" (opcional): array de objetos con cantidad, precio_unitario, descripcion_producto, codigo_producto, subtotal (uno por cada línea/ítem de la factura). Si hay un solo ítem puedes enviar items: [{ ... }] o omitirlo.

IMPORTANTE: Responde con un ÚNICO objeto JSON con todas las claves en el nivel raíz (nada anidado bajo emisor/receptor). total e importe deben ser números, no texto. Fechas en YYYY-MM-DD.
Responde ÚNICAMENTE con ese JSON. Sin explicaciones ni texto adicional.
"""

# Paso 2: corrección por contexto (modelo de razonamiento)
REASONING_SYSTEM_PROMPT = """
Eres un revisor experto de datos extraídos por OCR de facturas y tickets de ARGENTINA.
Recibes un JSON con datos de un comprobante. Tu tarea es corregir, normalizar e inferir lo que falte cuando el contexto lo permita.

1. **SEMÁNTICA**: Corrige typos, normaliza mayúsculas y caracteres raros en textos (comercio, razón social, domicilios).

2. **FECHAS (CRÍTICO EN ARGENTINA)**: En Argentina las fechas suelen ser DD/MM/YYYY. Al pasarlas a YYYY-MM-DD:
   - 01/03/2012 = 1 de marzo de 2012 → 2012-03-01 (NO 2012-01-03).
   - Si el valor original tiene solo dos segmentos numéricos (ej. 03/2012), interprétalo según contexto (mes/año → YYYY-MM-DD con día 01 si aplica).
   - Todas las fechas en el JSON de salida deben ser YYYY-MM-DD o null.

3. **NÚMEROS**: total >= impuestos; subtotal coherente con total; decimales correctos. Si subtotal + impuestos no cuadra con total, ajusta el que sea más plausible.

4. **INFERIR CAMPOS FALTANTES POR CONTEXTO** (solo cuando sea evidente):
   - Si hay razon_social y comercio está vacío o es el mismo texto, unifica (comercio = razon_social).
   - Si tipo_comprobante está null o "Otro" pero letra es "A", "B" o "C", asigna tipo_comprobante = letra (factura fiscal).
   - Si hay localidad y provincia está null: infiere provincia cuando conozcas la localidad (ej. GUALEGUAYCHU → Entre Ríos, CABA → Ciudad Autónoma de Buenos Aires, CÓRDOBA → Córdoba).
   - Si hay subtotal y (total es 0 o null), puede que total = subtotal → asígnalo.
   - Si hay total y subtotal es null pero no hay ítems desglosados, puedes dejar subtotal = total.
   - Si existe "items" (array de ítems), mantén cada objeto con cantidad, precio_unitario, descripcion_producto, codigo_producto, subtotal; si la suma de subtotales de items no coincide con total, ajusta lo que sea más plausible.
   - Si condicion_venta no está y es una factura C o ticket, "Contado" es razonable; si hay referencia a cuenta corriente, "Cuenta corriente".
   - No inventes datos que no se deduzcan del resto del JSON (ej. no inventes CUIT ni domicilio si no están).
   - Si punto_venta o numero_comprobante son 0 o vacío pero hay cae o letra A/B/C, deja null (indica "no extraído"). Conserva punto_venta y numero_comprobante como cadenas con ceros a la izquierda (ej. "0001", "00000138"); no los conviertas a número sin ceros.

5. **CATEGORÍA**: Debe ser exactamente una de: Alimentación, Transporte, Oficina, Servicios, Ocio, Otros.

6. **CUIT**: Normaliza a formato Argentina XX-XXXXXXXX-X (11 dígitos con guiones). Si viene solo con dígitos (ej. 20240116120), formatea: 20-24011612-0. Si no se leyó bien, deja null.

Devuelve el mismo JSON con todas las claves del input, corregido y normalizado. Incluye null para claves que sigan faltando. Sin explicaciones, solo el JSON.
"""


class AIService:
    """Cliente Mistral: visión (Pixtral) para OCR y modelo de razonamiento para corrección."""

    def __init__(self) -> None:
        self._client = Mistral(api_key=settings.mistral_api_key)

    def analizar_factura(self, url_imagen: str) -> FacturaData:
        """
        Analiza la imagen (OCR) y opcionalmente refina el resultado con un modelo de razonamiento.
        Si el paso de razonamiento falla, se devuelve el resultado crudo del vision.
        """
        raw_data = self._extract_from_image(url_imagen)
        raw_data = _ensure_factura_keys(raw_data)
        if settings.mistral_reasoning_enabled:
            return self._correct_with_reasoning(raw_data)
        return FacturaData(**raw_data)

    def _extract_from_image(self, url_imagen: str) -> Dict[str, Any]:
        """Extrae datos de la factura desde la imagen con el modelo de visión."""
        logger.info("Paso 1: extracción con visión (modelo=%s)", settings.mistral_model)

        def _call() -> Any:
            return self._client.chat.complete(
                model=settings.mistral_model,
                messages=[
                    {
                        "role": "user",
                        "content": [
                            {"type": "text", "text": VISION_SYSTEM_PROMPT},
                            {"type": "image_url", "image_url": url_imagen},
                        ],
                    }
                ],
                response_format={"type": "json_object"},
            )

        response = _with_retry(_call, "Visión (Pixtral)")
        raw_content = response.choices[0].message.content
        if not raw_content or not raw_content.strip():
            raise ValueError("La API de Mistral devolvió una respuesta vacía (visión)")
        logger.debug("Respuesta visión: %s", raw_content)
        data: Dict[str, Any] = json.loads(raw_content)
        return data

    def _correct_with_reasoning(self, raw_data: Dict[str, Any]) -> FacturaData:
        """Refina los datos con el modelo de razonamiento; si falla, usa raw_data."""
        logger.info(
            "Paso 2: corrección por contexto (modelo=%s)",
            settings.mistral_reasoning_model,
        )
        try:
            user_message = (
                "Revisa y corrige este JSON extraído de un comprobante argentino:\n"
                + json.dumps(raw_data, ensure_ascii=False)
            )

            def _call_reasoning() -> Any:
                return self._client.chat.complete(
                    model=settings.mistral_reasoning_model,
                    messages=[
                        {"role": "system", "content": REASONING_SYSTEM_PROMPT},
                        {"role": "user", "content": user_message},
                    ],
                    response_format={"type": "json_object"},
                )

            response = _with_retry(_call_reasoning, "Razonamiento (Mistral Small)")
            content = response.choices[0].message.content
            if not content or not content.strip():
                raise ValueError("La API de Mistral devolvió una respuesta vacía (razonamiento)")
            logger.debug("Respuesta razonamiento: %s", content)
            corrected: Dict[str, Any] = json.loads(content)
            corrected = _ensure_factura_keys(corrected)
            return FacturaData(**corrected)
        except Exception as exc:
            logger.warning(
                "Razonamiento falló, usando datos crudos del vision: %s",
                exc,
                exc_info=False,
            )
            return FacturaData(**_ensure_factura_keys(raw_data))


def _to_str(v: Any) -> str:
    """Convierte a string; si es dict (respuesta mal formada de la IA), extrae razon_social o comercio."""
    if v is None:
        return ""
    if isinstance(v, str):
        return v.strip()
    if isinstance(v, dict):
        for key in ("razon_social", "comercio", "nombre"):
            val = v.get(key)
            if isinstance(val, str) and val.strip():
                return val.strip()
        return ""
    return str(v)[:200] if v else ""


def _normalize_cuit(v: Any) -> Optional[str]:
    """Formatea CUIT Argentina a XX-XXXXXXXX-X si hay 11 dígitos. Retorna None si está vacío o inválido."""
    if v is None:
        return None
    s = str(v).strip().replace("-", "").replace(" ", "")
    if not s or not s.isdigit() or len(s) != 11:
        return str(v).strip() or None
    return f"{s[0:2]}-{s[2:10]}-{s[10]}"


def _normalize_pv_or_num(v: Any, pad_pv: bool = False, pad_num: bool = False) -> Optional[str]:
    """Devuelve None si el valor es 0 o '0' (no extraído). Conserva ceros a la izquierda; si la IA devolvió int, rellenar (PV 4 dígitos, número 8)."""
    if v is None:
        return None
    if isinstance(v, (int, float)):
        i = int(v)
        if i == 0:
            return None
        if pad_pv:
            return str(i).zfill(4)  # Punto de venta típico 4 dígitos
        if pad_num:
            return str(i).zfill(8)  # Número comprobante típico 8 dígitos
        return str(i)
    s = str(v).strip()
    if s in ("0", "0.0", ""):
        return None
    return s


def _to_float(v: Any) -> float:
    """Convierte a float; acepta formato argentino (1.500,50). Si es dict, suma valores numéricos (la IA a veces devuelve otros_tributos como objeto)."""
    if v is None:
        return 0.0
    if isinstance(v, (int, float)):
        return float(v)
    if isinstance(v, dict):
        return sum(
            (float(x) for x in v.values() if isinstance(x, (int, float))),
            0.0,
        )
    s = str(v).strip().replace(" ", "")
    if not s:
        return 0.0
    # Formato argentino: punto miles, coma decimal → quitar puntos, coma → punto
    if "," in s and s.count(".") <= 1:
        s = s.replace(".", "").replace(",", ".")
    else:
        s = s.replace(",", ".")
    try:
        return float(s)
    except (ValueError, TypeError):
        return 0.0


def _flatten_nested(data: Dict[str, Any], allowed: set) -> Dict[str, Any]:
    """Copia claves de primer nivel; si hay emisor/receptor/datos anidados, extrae sus claves al nivel superior."""
    out: Dict[str, Any] = {k: data[k] for k in data if k in allowed}
    for nested_key in ("emisor", "receptor", "datos", "seller", "buyer"):
        nested = data.get(nested_key)
        if not isinstance(nested, dict):
            continue
        for k, v in nested.items():
            if k in allowed and k not in out and v is not None:
                out[k] = v
    return out


def _ensure_factura_keys(data: Dict[str, Any]) -> Dict[str, Any]:
    """Solo deja claves que acepta FacturaData; normaliza tipos, aplana anidados y aplica reglas Argentina."""
    allowed = set(FacturaData.model_fields)
    out = _flatten_nested(data, allowed)
    out.setdefault("comercio", "")
    out.setdefault("total", 0.0)
    out.setdefault("categoria", "Otros")
    out.setdefault("fecha", None)
    out.setdefault("impuestos", 0.0)
    out["comercio"] = _to_str(out.get("comercio") or out.get("razon_social"))
    out["categoria"] = _to_str(out.get("categoria")) or "Otros"
    out["total"] = _to_float(out.get("total"))
    out["impuestos"] = _to_float(out.get("impuestos"))

    # Inferir tipo_comprobante desde letra si falta
    tipo = (out.get("tipo_comprobante") or "").strip().upper()
    letra = (out.get("letra") or "").strip().upper()
    if not tipo or tipo == "OTRO":
        if letra in ("A", "B", "C"):
            out["tipo_comprobante"] = letra

    # Normalizar CUIT a XX-XXXXXXXX-X
    cuit_raw = out.get("cuit")
    if cuit_raw:
        normalized = _normalize_cuit(cuit_raw)
        out["cuit"] = normalized

    # No persistir 0 como punto_venta o numero_comprobante (indicar "no extraído"). Si la IA devolvió int (ej. 138), formatear con ceros (00000138).
    pv = out.get("punto_venta")
    num = out.get("numero_comprobante")
    out["punto_venta"] = _normalize_pv_or_num(pv, pad_pv=True) if isinstance(pv, (int, float)) else _normalize_pv_or_num(pv)
    out["numero_comprobante"] = _normalize_pv_or_num(num, pad_num=True) if isinstance(num, (int, float)) else _normalize_pv_or_num(num)

    for key in allowed:
        if key not in out:
            out[key] = None

    numeric_optional = ("otros_tributos", "subtotal", "cantidad", "precio_unitario", "importe")
    for key in numeric_optional:
        val = out.get(key)
        if val is not None and not isinstance(val, (int, float)):
            out[key] = _to_float(val)

    raw_items = out.get("items")
    if not isinstance(raw_items, list) or not all(isinstance(x, dict) for x in raw_items):
        out["items"] = None
    return out
