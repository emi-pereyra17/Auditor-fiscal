using apinet.DTOs;
using apinet.Models;

namespace apinet.Services;

public static class AuditoriaFacturaMapper
{
    private static string EstadoDesdeFactura(AuditoriaFactura f)
    {
        if (!string.IsNullOrWhiteSpace(f.Cuit) && f.Total > 0)
            return "validado";
        if (f.ProcesadoEl.HasValue)
            return "en_proceso";
        return "pendiente";
    }

    private static string NombreArchivoDesdeUrl(string urlFactura)
    {
        try
        {
            var uri = new Uri(urlFactura);
            var segment = uri.Segments.LastOrDefault();
            if (string.IsNullOrEmpty(segment)) return "documento";
            var parts = segment.IndexOf('-') >= 0 ? segment.AsSpan(segment.IndexOf('-') + 1) : segment.AsSpan();
            return parts.ToString();
        }
        catch
        {
            return "documento";
        }
    }

    public static DocumentoAuditoriaDto ToDocumentoAuditoriaDto(this AuditoriaFactura f)
    {
        return new DocumentoAuditoriaDto(
            Id: f.Id.ToString(),
            UrlImagen: f.UrlFactura,
            NombreArchivo: NombreArchivoDesdeUrl(f.UrlFactura),
            SubidoEn: f.ProcesadoEl ?? DateTime.UtcNow,
            Estado: EstadoDesdeFactura(f),
            Metadatos: ToMetadatosFacturaDto(f));
    }

    public static MetadatosFacturaDto ToMetadatosFacturaDto(this AuditoriaFactura f)
    {
        var tipo = string.IsNullOrWhiteSpace(f.TipoComprobante) ? "Otro" : f.TipoComprobante.Trim();
        if (tipo.Length > 1) tipo = tipo[..1].ToUpperInvariant();
        if (tipo != "A" && tipo != "B" && tipo != "C") tipo = "Otro";

        var netoGravado = f.Subtotal ?? (f.Total - f.Impuestos);
        if (netoGravado < 0) netoGravado = 0;

        return new MetadatosFacturaDto(
            TipoComprobante: tipo,
            PuntoVenta: f.PuntoVenta ?? "",
            NumeroComprobante: f.NumeroComprobante ?? "",
            FechaEmision: (f.FechaEmision ?? f.Fecha)?.ToString("yyyy-MM-dd") ?? DateTime.UtcNow.ToString("yyyy-MM-dd"),
            CuitProveedor: f.Cuit ?? "",
            RazonSocialProveedor: f.RazonSocial ?? "",
            Cae: f.Cae,
            VencimientoCae: f.VencimientoCae?.ToString("yyyy-MM-dd"),
            NetoGravado: netoGravado,
            NetoNoGravado: f.OtrosTributos ?? 0,
            Iva: f.Impuestos,
            Total: f.Total,
            Categoria: f.Categoria);
    }

    public static FilaLibroIvaComprasDto ToFilaLibroIvaComprasDto(this AuditoriaFactura f)
    {
        var tipo = string.IsNullOrWhiteSpace(f.TipoComprobante) ? "Otro" : f.TipoComprobante.Trim();
        if (tipo.Length > 1) tipo = tipo[..1].ToUpperInvariant();
        if (tipo != "A" && tipo != "B" && tipo != "C") tipo = "Otro";
        var netoGravado = f.Subtotal ?? (f.Total - f.Impuestos);
        if (netoGravado < 0) netoGravado = 0;

        return new FilaLibroIvaComprasDto(
            Id: f.Id.ToString(),
            Fecha: (f.FechaEmision ?? f.Fecha)?.ToString("yyyy-MM-dd") ?? "",
            TipoComprobante: tipo,
            PuntoVenta: f.PuntoVenta ?? "",
            NumeroComprobante: f.NumeroComprobante ?? "",
            CuitProveedor: f.Cuit ?? "",
            RazonSocialProveedor: f.RazonSocial ?? "",
            ImporteNetoGravado: netoGravado,
            ImporteIva: f.Impuestos,
            ImporteNoGravado: f.OtrosTributos ?? 0,
            ImporteTotal: f.Total,
            Cae: f.Cae);
    }

    public static void ApplyMetadatos(AuditoriaFactura entity, MetadatosFacturaDto dto)
    {
        entity.TipoComprobante = dto.TipoComprobante;
        entity.PuntoVenta = dto.PuntoVenta;
        entity.NumeroComprobante = dto.NumeroComprobante;
        var fechaEmision = DateTime.TryParse(dto.FechaEmision, out var fe) ? fe : (DateTime?)null;
        entity.FechaEmision = fechaEmision;
        entity.Fecha = fechaEmision ?? entity.Fecha;
        entity.Cuit = dto.CuitProveedor;
        entity.RazonSocial = dto.RazonSocialProveedor;
        entity.Cae = dto.Cae;
        entity.VencimientoCae = !string.IsNullOrEmpty(dto.VencimientoCae) && DateTime.TryParse(dto.VencimientoCae, out var vc) ? vc : null;
        entity.Subtotal = dto.NetoGravado;
        entity.OtrosTributos = dto.NetoNoGravado;
        entity.Impuestos = dto.Iva;
        entity.Total = dto.Total;
        entity.Categoria = dto.Categoria ?? entity.Categoria;
    }
}
