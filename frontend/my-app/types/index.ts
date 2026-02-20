/**
 * Tipos alineados con la API .NET y datos extraídos por IA (Mistral/Pixtral).
 * Incluye campos requeridos para Libro IVA Compras (Argentina).
 */

/** Tipos de comprobante fiscal Argentina (A, B, C, etc.) */
export type TipoComprobante = "A" | "B" | "C" | "Otro";

/** Estado del documento en el flujo de auditoría */
export type EstadoAuditoria = "pendiente" | "en_proceso" | "validado" | "rechazado";

/** Respuesta del endpoint POST /api/Auditor/subir */
export interface SubirFacturaResponse {
  message: string;
  url: string;
  processedAt: string;
}

/** Metadatos extraídos por IA de factura/ticket */
export interface MetadatosFactura {
  tipoComprobante: TipoComprobante;
  /** Punto de venta tal como en la factura (ej. "0001") */
  puntoVenta: string;
  /** Número de comprobante tal como en la factura (ej. "00000138") */
  numeroComprobante: string;
  fechaEmision: string;
  cuitProveedor: string;
  razonSocialProveedor: string;
  cae?: string;
  vencimientoCae?: string;
  /** Importe neto gravado */
  netoGravado: number;
  /** Importe neto no gravado */
  netoNoGravado: number;
  /** IVA 21%, 10.5%, etc. */
  iva: number;
  /** Importe total */
  total: number;
  /** Categoría para dashboards (ej: Oficina, Combustible, Servicios) */
  categoria?: string;
}

/** Documento/factura con imagen y metadatos (validados o por validar) */
export interface DocumentoAuditoria {
  id: string;
  urlImagen: string;
  nombreArchivo: string;
  subidoEn: string;
  estado: EstadoAuditoria;
  metadatos: MetadatosFactura | null;
  /** Si la IA aún no procesó, metadatos puede ser null */
}

/** Fila para Libro IVA Compras (formato AFIP/Argentina) */
export interface FilaLibroIvaCompras {
  id: string;
  fecha: string;
  tipoComprobante: TipoComprobante;
  puntoVenta: string;
  numeroComprobante: string;
  cuitProveedor: string;
  razonSocialProveedor: string;
  importeNetoGravado: number;
  importeIva: number;
  importeNoGravado: number;
  importeTotal: number;
  cae?: string;
}

/** Resumen por categoría para dashboard */
export interface GastosPorCategoria {
  categoria: string;
  total: number;
  cantidad: number;
}

/** Resumen por proveedor para dashboard */
export interface GastosPorProveedor {
  cuit: string;
  razonSocial: string;
  total: number;
  cantidad: number;
}
