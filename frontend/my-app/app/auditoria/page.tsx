"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SideBySideView } from "@/components/auditoria/SideBySideView";
import { UploadFactura } from "@/components/auditoria/UploadFactura";
import { listarDocumentos } from "@/lib/api";
import type { DocumentoAuditoria } from "@/types";
import { FileText, Loader2, RefreshCw, Search, X } from "lucide-react";
import { LoadingMessage } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const POLL_INTERVAL_MS = 3000;
const ESPERANDO_MAX_MS = 120000; // 2 min

export default function AuditoriaPage() {
  const searchParams = useSearchParams();
  const [documentos, setDocumentos] = useState<DocumentoAuditoria[]>([]);
  const [seleccionado, setSeleccionado] = useState<DocumentoAuditoria | null>(null);
  const [loading, setLoading] = useState(true);
  const [esperandoExtraccion, setEsperandoExtraccion] = useState(false);
  const [refrescando, setRefrescando] = useState(false);
  const [filtroBusqueda, setFiltroBusqueda] = useState("");
  const [idsOcultos, setIdsOcultos] = useState<Set<string>>(() => new Set());
  const [docAConfirmarEliminar, setDocAConfirmarEliminar] = useState<DocumentoAuditoria | null>(null);
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const esperandoDesdeRef = useRef<number | null>(null);

  // Si se llegó desde Libro IVA con ?id=xxx, seleccionar ese documento al cargar la lista
  useEffect(() => {
    const id = searchParams.get("id");
    if (!id || documentos.length === 0) return;
    const doc = documentos.find((d) => d.id === id);
    if (doc) setSeleccionado(doc);
  }, [documentos, searchParams]);

  const load = useCallback(async (skipLoading = false, cacheBust = false) => {
    if (!skipLoading) setLoading(true);
    try {
      const list = await listarDocumentos(cacheBust);
      setDocumentos(list);
      const enProceso = list.filter((d) => d.estado === "en_proceso");
      setSeleccionado((prev) => {
        if (enProceso.length > 0) {
          const primeroEnProceso = enProceso[0];
          return list.find((d) => d.id === primeroEnProceso.id) ?? primeroEnProceso;
        }
        if (!prev && list.length > 0) return list[0];
        if (prev && list.some((d) => d.id === prev.id)) {
          return list.find((d) => d.id === prev!.id) ?? prev;
        }
        return prev;
      });
      if (enProceso.length === 0) {
        setEsperandoExtraccion(false);
        esperandoDesdeRef.current = null;
      }
    } catch {
      if (!skipLoading) {
        setDocumentos([]);
        setSeleccionado(null);
      }
    } finally {
      if (!skipLoading) setLoading(false);
    }
  }, []);

  const handleRecargar = useCallback(async () => {
    setRefrescando(true);
    await load(false, true);
    setRefrescando(false);
  }, [load]);

  useEffect(() => {
    load();
  }, []);

  const handleSubido = useCallback(() => {
    setEsperandoExtraccion(true);
    esperandoDesdeRef.current = Date.now();
    load();
  }, [load]);

  // Polling: cuando esperamos extracción O hay en_proceso, refrescar cada 3s sin caché
  useEffect(() => {
    const tieneEnProceso = documentos.some((d) => d.estado === "en_proceso");
    const debePolling = esperandoExtraccion || tieneEnProceso;
    if (!debePolling) {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
        pollingRef.current = null;
      }
      return;
    }
    // Timeout: dejar de esperar tras 2 min
    if (esperandoExtraccion && esperandoDesdeRef.current !== null) {
      const elapsed = Date.now() - esperandoDesdeRef.current;
      if (elapsed > ESPERANDO_MAX_MS) {
        setEsperandoExtraccion(false);
        esperandoDesdeRef.current = null;
      }
    }
    pollingRef.current = setInterval(() => {
      load(true, true);
    }, POLL_INTERVAL_MS);
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, [documentos, esperandoExtraccion, load]);

  const documentosVisibles = useMemo(() => {
    const visibles = documentos.filter((d) => !idsOcultos.has(d.id));
    if (!filtroBusqueda.trim()) return visibles;
    const q = filtroBusqueda.trim().toLowerCase();
    return visibles.filter((d) => getDocumentoLabel(d).toLowerCase().includes(q));
  }, [documentos, idsOcultos, filtroBusqueda]);

  const ocultarDeLista = useCallback((doc: DocumentoAuditoria) => {
    setIdsOcultos((prev) => new Set(prev).add(doc.id));
    setDocAConfirmarEliminar(null);
    setSeleccionado((prev) => {
      if (prev?.id !== doc.id) return prev;
      const otros = documentosVisibles.filter((d) => d.id !== doc.id);
      return otros[0] ?? null;
    });
  }, [documentosVisibles]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Auditoría
          </h1>
          <p className="mt-1 text-muted-foreground">
            Valide los datos extraídos por IA comparando imagen y formulario.
          </p>
          <div className="mt-3 h-1 w-12 rounded-full bg-primary/60" aria-hidden />
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleRecargar}
          disabled={refrescando || loading}
          className="shrink-0"
        >
          {refrescando ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          <span className="ml-2">Recargar</span>
        </Button>
      </div>
      <UploadFactura onSubido={handleSubido} />
      {(esperandoExtraccion || documentos.some((d) => d.estado === "en_proceso")) && (
        <div className="flex items-center gap-4 rounded-xl border border-primary/40 bg-gradient-to-r from-primary/10 to-primary/5 px-5 py-4 shadow-sm">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/20">
            <Loader2 className="h-6 w-6 animate-spin text-primary" aria-hidden />
          </div>
          <div>
            <p className="font-medium text-foreground">
              Extrayendo datos de la factura con IA…
            </p>
            <p className="text-sm text-muted-foreground">
              La vista se actualizará automáticamente cuando termine. Las imágenes se cargarán solas.
            </p>
          </div>
        </div>
      )}
      {loading ? (
        <LoadingMessage message="Buscando documentos…" />
      ) : documentos.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No hay documentos. Suba una factura para comenzar.
        </p>
      ) : (
        <>
          {/* Fila 1: lista de facturas (una sola franja arriba) */}
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-sm font-medium text-foreground">Facturas ({documentosVisibles.length})</p>
              <div className="relative w-full min-w-0 flex-1 sm:max-w-xs">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Buscar por razón social, fecha…"
                  value={filtroBusqueda}
                  onChange={(e) => setFiltroBusqueda(e.target.value)}
                  className="pl-9"
                  aria-label="Buscar facturas"
                />
              </div>
            </div>
            <ul
              className="flex min-h-0 flex-col gap-1 overflow-y-auto rounded-xl border-2 border-border bg-muted/30 py-1 shadow-sm"
              style={{ maxHeight: "160px" }}
              role="listbox"
              aria-label="Lista de facturas"
            >
              {documentosVisibles.length === 0 ? (
                <li className="px-3 py-4 text-center text-sm text-muted-foreground">
                  {documentos.filter((d) => !idsOcultos.has(d.id)).length === 0
                    ? "No hay documentos."
                    : "Ninguna coincide con la búsqueda."}
                </li>
              ) : (
                documentosVisibles.map((doc) => {
                  const label = getDocumentoLabel(doc);
                  const isSelected = seleccionado?.id === doc.id;
                  return (
                    <li key={doc.id} role="option" aria-selected={isSelected}>
                      <div
                        className={`flex items-center gap-2 rounded-md px-2 py-2 text-left text-sm transition-colors ${
                          isSelected
                            ? "bg-primary/15 text-primary ring-1 ring-primary/30"
                            : "hover:bg-muted/80"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setSeleccionado(doc)}
                          className="min-w-0 flex-1 truncate text-left"
                          title={doc.nombreArchivo}
                        >
                          <span className="flex items-center gap-2">
                            <FileText className="h-4 w-4 shrink-0" />
                            <span className="truncate">{label}</span>
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDocAConfirmarEliminar(doc);
                          }}
                          className="shrink-0 rounded p-1 text-muted-foreground hover:bg-destructive/15 hover:text-destructive"
                          title="Quitar de la lista (solo en esta sesión)"
                          aria-label="Quitar de la lista"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </li>
                  );
                })
              )}
            </ul>
          </div>

          {/* Fila 2: imagen de la factura (más grande) + formulario de edición */}
          <div className="min-w-0">
            {seleccionado && documentosVisibles.some((d) => d.id === seleccionado.id) ? (
              <SideBySideView documento={seleccionado} onValidado={() => load(true)} />
            ) : documentosVisibles.length > 0 ? (
              <p className="rounded-xl border-2 border-dashed border-border bg-muted/20 px-4 py-12 text-center text-sm text-muted-foreground">
                Elija una factura de la lista.
              </p>
            ) : null}
          </div>

          {docAConfirmarEliminar && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
              role="dialog"
              aria-modal="true"
              aria-labelledby="confirmar-eliminar-titulo"
            >
              <div className="w-full max-w-sm rounded-xl border border-border bg-background p-5 shadow-lg">
                <h2 id="confirmar-eliminar-titulo" className="text-lg font-semibold text-foreground">
                  ¿Quitar de la lista?
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Se quitará &quot;{getDocumentoLabel(docAConfirmarEliminar)}&quot; de la lista en esta sesión. Al recargar la página volverá a aparecer.
                </p>
                <div className="mt-6 flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setDocAConfirmarEliminar(null)}
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={() => ocultarDeLista(docAConfirmarEliminar)}
                  >
                    Quitar
                  </Button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function getDocumentoLabel(doc: DocumentoAuditoria): string {
  const meta = doc.metadatos;
  const fecha = meta?.fechaEmision
    ? formatFecha(meta.fechaEmision)
    : doc.subidoEn
      ? formatFecha(doc.subidoEn.slice(0, 10))
      : "";
  const razon = meta?.razonSocialProveedor?.trim() || "";
  if (razon && fecha) return `${razon} · ${fecha}`;
  if (razon) return razon;
  if (fecha) return fecha;
  return doc.nombreArchivo || `Documento ${doc.id}`;
}

function formatFecha(iso: string): string {
  const [y, m, d] = iso.split("-");
  if (d && m && y) return `${d}/${m}/${y}`;
  return iso;
}
