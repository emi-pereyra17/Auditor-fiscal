"use client";

import { useCallback, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { subirFactura } from "@/lib/api";
import { Upload, CheckCircle } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";

interface UploadFacturaProps {
  onSubido?: () => void;
}

export function UploadFactura({ onSubido }: UploadFacturaProps) {
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleFile = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setMessage(null);
      setUploading(true);
      try {
        const res = await subirFactura(file);
        setMessage(res.message ?? "Archivo subido. Se procesará con IA.");
        onSubido?.();
      } catch (err) {
        setMessage(err instanceof Error ? err.message : "Error al subir.");
      } finally {
        setUploading(false);
        e.target.value = "";
      }
    },
    [onSubido]
  );

  return (
    <Card className="border-2 border-border border-l-4 border-l-primary shadow-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Upload className="h-4 w-4" />
          </span>
          Subir factura o ticket
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Imagen o PDF. Se extraerán metadatos (CUIT, CAE, IVA, etc.) con IA.
        </p>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <label className="cursor-pointer">
          <input
            type="file"
            accept=".pdf,image/*"
            className="sr-only"
            onChange={handleFile}
            disabled={uploading}
          />
          <span className="inline-flex h-10 items-center justify-center rounded-lg border-2 border-primary/40 bg-primary/5 px-4 py-2 font-medium text-primary transition-colors hover:border-primary/60 hover:bg-primary/10 disabled:pointer-events-none disabled:opacity-50">
            {uploading ? (
              <Spinner size="sm" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            <span className="ml-2">
              {uploading ? "Subiendo…" : "Seleccionar archivo"}
            </span>
          </span>
        </label>
        {message && (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <CheckCircle className="h-4 w-4 text-emerald-600" />
            {message}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
