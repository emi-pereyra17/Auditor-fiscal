namespace apinet.DTOs;

public record MetadatosFacturaDto(
    string TipoComprobante,
    string PuntoVenta,
    string NumeroComprobante,
    string FechaEmision,
    string CuitProveedor,
    string RazonSocialProveedor,
    string? Cae,
    string? VencimientoCae,
    decimal NetoGravado,
    decimal NetoNoGravado,
    decimal Iva,
    decimal Total,
    string? Categoria);
