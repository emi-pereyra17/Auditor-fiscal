"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { DocumentoAuditoria, MetadatosFactura } from "@/types";
import { Save, Loader2, ZoomIn, ZoomOut, RotateCcw, AlertCircle, CheckCircle2 } from "lucide-react";
import { actualizarMetadatos } from "@/lib/api";

interface SideBySideViewProps {
  documento: DocumentoAuditoria;
  onValidado?: () => void;
}

export function SideBySideView({ documento, onValidado }: SideBySideViewProps) {
  const [form, setForm] = useState<MetadatosFactura>(
    documento.metadatos ?? getMetadatosVacios()
  );
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<"success" | "error" | null>(null);

  // Sincronizar formulario cuando se cambia de documento
  useEffect(() => {
    setForm(documento.metadatos ?? getMetadatosVacios());
  }, [documento.id]);

  // Zoom y pan de la imagen
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [documento.id]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.15 : 0.15;
      setZoom((z) => Math.min(3, Math.max(0.5, z + delta)));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoom <= 1) return;
    e.preventDefault();
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPan({
      x: e.clientX - dragStartRef.current.x,
      y: e.clientY - dragStartRef.current.y,
    });
  };

  const handleMouseUp = () => setIsDragging(false);

  const handleMouseLeave = () => setIsDragging(false);

  const resetZoomPan = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleChange = (field: keyof MetadatosFactura, value: string | number) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      await actualizarMetadatos(documento.id, form);
      setFeedback("success");
      // Refrescar lista después de mostrar el cartelito (evita que el spinner reemplace la vista y oculte el toast)
      setTimeout(() => {
        onValidado?.();
        setFeedback(null);
      }, 4000);
    } catch {
      setFeedback("error");
      setTimeout(() => setFeedback(null), 5000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
      <Card className="min-w-0 border-2 border-border shadow-md">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Imagen del comprobante</CardTitle>
          <p className="text-sm text-muted-foreground">{documento.nombreArchivo}</p>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {documento.urlImagen.match(/\.(jpg|jpeg|png|webp)$/i) ? (
              <>
                <div
                  ref={containerRef}
                  className="relative aspect-[4/3] w-full min-h-[320px] overflow-hidden rounded-lg border-2 border-border bg-muted select-none lg:min-h-[480px]"
                  style={{ cursor: zoom > 1 ? (isDragging ? "grabbing" : "grab") : "default" }}
                  onMouseDown={handleMouseDown}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseLeave}
                >
                  <div
                    className="absolute inset-0 flex items-center justify-center transition-transform duration-75"
                    style={{
                      transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                    }}
                  >
                    <div className="relative h-full w-full min-h-[200px]">
                      <Image
                        src={documento.urlImagen}
                        alt={documento.nombreArchivo}
                        fill
                        className="object-contain"
                        unoptimized
                        draggable={false}
                      />
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setZoom((z) => Math.min(3, z + 0.25))}
                    title="Acercar"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setZoom((z) => Math.max(0.5, z - 0.25))}
                    title="Alejar"
                  >
                    <ZoomOut className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={resetZoomPan}
                    title="Restablecer zoom"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                  <span className="text-xs text-muted-foreground">
                    {Math.round(zoom * 100)}% · Rueda para zoom, arrastrar para mover
                  </span>
                </div>
              </>
            ) : (
              <div className="flex aspect-[4/3] w-full items-center justify-center rounded-lg border-2 border-border bg-muted text-muted-foreground">
                <a
                  href={documento.urlImagen}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline"
                >
                  Ver archivo (PDF u otro)
                </a>
              </div>
            )}
          </div>
          <div className="mt-2">
            <Badge variant={documento.estado === "validado" ? "success" : "secondary"}>
              {documento.estado}
            </Badge>
          </div>
        </CardContent>
      </Card>
      <Card className="border-2 border-border shadow-md">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Datos extraídos (editable)</CardTitle>
          <p className="text-sm text-muted-foreground">
            {documento.estado === "en_proceso"
              ? "La IA está extrayendo los datos. Se cargarán automáticamente."
              : "Corrija lo que la IA extrajo y guarde para validar."}
          </p>
        </CardHeader>
        <CardContent className="relative">
          {/* Overlay de carga mientras el worker extrae */}
          {documento.estado === "en_proceso" && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-lg bg-background/80 backdrop-blur-[2px]">
              <Loader2 className="h-10 w-10 animate-spin text-primary" aria-hidden />
              <p className="text-sm font-medium text-foreground">Esperando datos extraídos…</p>
              <p className="text-xs text-muted-foreground">La vista se actualizará sola</p>
            </div>
          )}
          {/* Cartelito flotante de éxito */}
          {feedback === "success" && (
            <div
              role="alert"
              className="fixed right-6 top-6 z-50 flex items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 shadow-lg"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-200">
                <CheckCircle2 className="h-4 w-4 text-emerald-700" />
              </span>
              <span>Se ha modificado y validado correctamente.</span>
            </div>
          )}
          {/* Cartelito flotante de error */}
          {feedback === "error" && (
            <div
              role="alert"
              className="fixed right-6 top-6 z-50 flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800 shadow-lg"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-200">
                <AlertCircle className="h-4 w-4 text-red-700" />
              </span>
              <span>No se pudieron guardar los datos. Compruebe que la API esté en ejecución e intente de nuevo.</span>
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-foreground">
                  Tipo comprobante
                </label>
                <select
                  value={form.tipoComprobante}
                  onChange={(e) =>
                    handleChange("tipoComprobante", e.target.value as MetadatosFactura["tipoComprobante"])
                  }
                  className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="A">Factura A</option>
                  <option value="B">Factura B</option>
                  <option value="C">Factura C</option>
                  <option value="Otro">Otro</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-foreground">
                  Punto de venta
                </label>
                <Input
                  type="text"
                  value={form.puntoVenta}
                  onChange={(e) => handleChange("puntoVenta", e.target.value)}
                  placeholder="0001"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-foreground">
                Número comprobante
              </label>
              <Input
                type="text"
                value={form.numeroComprobante}
                onChange={(e) =>
                  handleChange("numeroComprobante", e.target.value)
                }
                placeholder="00000138"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-foreground">
                Fecha emisión
              </label>
              <Input
                type="date"
                value={form.fechaEmision.slice(0, 10)}
                onChange={(e) => handleChange("fechaEmision", e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-foreground">
                CUIT proveedor
              </label>
              <Input
                value={form.cuitProveedor}
                onChange={(e) => handleChange("cuitProveedor", e.target.value)}
                placeholder="20-12345678-9"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-foreground">
                Razón social
              </label>
              <Input
                value={form.razonSocialProveedor}
                onChange={(e) =>
                  handleChange("razonSocialProveedor", e.target.value)
                }
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-foreground">
                  CAE (opcional)
                </label>
                <Input
                  value={form.cae ?? ""}
                  onChange={(e) => handleChange("cae", e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-foreground">
                  Neto gravado
                </label>
                <Input
                  type="number"
                  step="0.01"
                  value={form.netoGravado}
                  onChange={(e) =>
                    handleChange("netoGravado", Number(e.target.value))
                  }
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-foreground">
                  IVA
                </label>
                <Input
                  type="number"
                  step="0.01"
                  value={form.iva}
                  onChange={(e) => handleChange("iva", Number(e.target.value))}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-foreground">
                  Total
                </label>
                <Input
                  type="number"
                  step="0.01"
                  value={form.total}
                  onChange={(e) => handleChange("total", Number(e.target.value))}
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-foreground">
                Categoría (opcional)
              </label>
              <Input
                value={form.categoria ?? ""}
                onChange={(e) => handleChange("categoria", e.target.value)}
                placeholder="Oficina, Combustible, etc."
              />
            </div>
            <Button type="submit" disabled={saving}>
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span className="ml-2">Guardar y validar</span>
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function getMetadatosVacios(): MetadatosFactura {
  return {
    tipoComprobante: "B",
    puntoVenta: "",
    numeroComprobante: "",
    fechaEmision: new Date().toISOString().slice(0, 10),
    cuitProveedor: "",
    razonSocialProveedor: "",
    netoGravado: 0,
    netoNoGravado: 0,
    iva: 0,
    total: 0,
  };
}
