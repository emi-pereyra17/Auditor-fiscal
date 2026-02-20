"use client";

import { useEffect, useRef, useState } from "react";
import { LibroIvaComprasTable } from "@/components/libro-iva/LibroIvaComprasTable";
import { obtenerLibroIvaCompras } from "@/lib/api";
import type { FilaLibroIvaCompras } from "@/types";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LoadingMessage } from "@/components/ui/spinner";

const POLL_INTERVAL_MS = 8000;
const POLL_DURATION_MS = 120000; // 2 min

export default function LibroIvaComprasPage() {
  const [data, setData] = useState<FilaLibroIvaCompras[]>([]);
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");
  const [loading, setLoading] = useState(true);
  const mountedAt = useRef(Date.now());

  useEffect(() => {
    let cancelled = false;
    async function load(showLoading = true) {
      if (showLoading) setLoading(true);
      try {
        const list = await obtenerLibroIvaCompras(desde || undefined, hasta || undefined);
        if (!cancelled) setData(list);
      } catch {
        if (!cancelled && showLoading) setData([]);
      } finally {
        if (!cancelled && showLoading) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [desde, hasta]);

  // Auto-refresco cada 8 s durante 2 min (por si el worker acaba de procesar facturas)
  useEffect(() => {
    const elapsed = () => Date.now() - mountedAt.current;
    const id = setInterval(() => {
      if (elapsed() > POLL_DURATION_MS) return;
      obtenerLibroIvaCompras(desde || undefined, hasta || undefined).then(setData).catch(() => {});
    }, POLL_INTERVAL_MS);
    return () => clearInterval(id);
  }, [desde, hasta]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Libro IVA Compras
        </h1>
        <p className="mt-1 text-muted-foreground">
          Formato requerido en Argentina para liquidación de impuestos.
        </p>
        <div className="mt-3 h-1 w-12 rounded-full bg-primary/60" aria-hidden />
      </div>
      <Card className="border-l-4 border-l-primary">
        <CardHeader>
          <CardTitle className="text-base">Filtros (período)</CardTitle>
          <p className="text-sm text-muted-foreground">
            Opcional: defina rango de fechas para el reporte.
          </p>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-foreground">
              Desde
            </label>
            <Input
              type="date"
              value={desde}
              onChange={(e) => setDesde(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-foreground">
              Hasta
            </label>
            <Input
              type="date"
              value={hasta}
              onChange={(e) => setHasta(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>
      {loading ? (
        <LoadingMessage message="Buscando libro IVA…" />
      ) : data.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Sin datos para el período seleccionado. Suba facturas y valídelas en Auditoría.
        </p>
      ) : (
        <LibroIvaComprasTable data={data} />
      )}
    </div>
  );
}
