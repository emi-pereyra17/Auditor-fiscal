/**
 * Cliente API para el backend .NET (Auditor Fiscal).
 * Base URL configurable por entorno.
 */

const defaultApiUrl = "http://localhost:5196";

const getBaseUrl = () => {
  return process.env.NEXT_PUBLIC_API_URL ?? defaultApiUrl;
};

export const apiBaseUrl = getBaseUrl();

export interface ApiError {
  detail?: string;
  title?: string;
  status?: number;
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const err: ApiError = {
      detail: (body as { detail?: string }).detail ?? res.statusText,
      title: (body as { title?: string }).title,
      status: res.status,
    };
    throw new Error(err.detail ?? "Error en la solicitud");
  }
  return res.json() as Promise<T>;
}

/**
 * Sube una factura o ticket (imagen/PDF) al backend.
 * El archivo se encola para procesamiento con IA.
 */
export async function subirFactura(file: File): Promise<import("@/types").SubirFacturaResponse> {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch(`${apiBaseUrl}/api/Auditor/subir`, {
    method: "POST",
    body: formData,
  });
  return handleResponse<import("@/types").SubirFacturaResponse>(res);
}

/**
 * Lista documentos para auditoría (desde la API).
 * @param cacheBust - si es true, añade query para evitar caché (útil al hacer polling).
 */
export async function listarDocumentos(cacheBust = false): Promise<import("@/types").DocumentoAuditoria[]> {
  if (!apiBaseUrl) return [];
  try {
    const url = cacheBust ? `${apiBaseUrl}/api/Auditor/documentos?_=${Date.now()}` : `${apiBaseUrl}/api/Auditor/documentos`;
    const res = await fetch(url, { cache: "no-store" });
    if (res.ok) return handleResponse<import("@/types").DocumentoAuditoria[]>(res);
  } catch (err) {
    console.error("[api] listarDocumentos:", err);
  }
  return [];
}

/**
 * Actualiza metadatos de un documento (validación manual) vía PATCH.
 */
export async function actualizarMetadatos(
  documentoId: string,
  metadatos: import("@/types").MetadatosFactura
): Promise<void> {
  const res = await fetch(`${apiBaseUrl}/api/Auditor/documentos/${documentoId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(metadatos),
  });
  if (!res.ok) throw new Error("Error al actualizar metadatos");
}

/**
 * Obtiene datos para Libro IVA Compras (desde la API).
 */
export async function obtenerLibroIvaCompras(
  _desde?: string,
  _hasta?: string
): Promise<import("@/types").FilaLibroIvaCompras[]> {
  if (!apiBaseUrl) return [];
  try {
    const params = new URLSearchParams();
    if (_desde) params.set("desde", _desde);
    if (_hasta) params.set("hasta", _hasta);
    const res = await fetch(`${apiBaseUrl}/api/Reportes/libro-iva-compras?${params}`);
    if (res.ok) return handleResponse<import("@/types").FilaLibroIvaCompras[]>(res);
  } catch (err) {
    console.error("[api] obtenerLibroIvaCompras:", err);
  }
  return [];
}

/**
 * Gastos por categoría para dashboard (desde la API).
 */
export async function obtenerGastosPorCategoria(): Promise<
  import("@/types").GastosPorCategoria[]
> {
  if (!apiBaseUrl) return [];
  try {
    const res = await fetch(`${apiBaseUrl}/api/Dashboard/gastos-por-categoria`);
    if (res.ok) return handleResponse<import("@/types").GastosPorCategoria[]>(res);
  } catch (err) {
    console.error("[api] obtenerGastosPorCategoria:", err);
  }
  return [];
}

/**
 * Gastos por proveedor para dashboard (desde la API).
 */
export async function obtenerGastosPorProveedor(): Promise<
  import("@/types").GastosPorProveedor[]
> {
  if (!apiBaseUrl) return [];
  try {
    const res = await fetch(`${apiBaseUrl}/api/Dashboard/gastos-por-proveedor`);
    if (res.ok) return handleResponse<import("@/types").GastosPorProveedor[]>(res);
  } catch (err) {
    console.error("[api] obtenerGastosPorProveedor:", err);
  }
  return [];
}
