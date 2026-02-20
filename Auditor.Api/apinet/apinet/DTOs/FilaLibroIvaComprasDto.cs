namespace apinet.DTOs;

public record FilaLibroIvaComprasDto(
    string Id,
    string Fecha,
    string TipoComprobante,
    string PuntoVenta,
    string NumeroComprobante,
    string CuitProveedor,
    string RazonSocialProveedor,
    decimal ImporteNetoGravado,
    decimal ImporteIva,
    decimal ImporteNoGravado,
    decimal ImporteTotal,
    string? Cae);
