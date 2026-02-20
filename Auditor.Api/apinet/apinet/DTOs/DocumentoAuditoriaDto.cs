namespace apinet.DTOs;

public record DocumentoAuditoriaDto(
    string Id,
    string UrlImagen,
    string NombreArchivo,
    DateTime SubidoEn,
    string Estado,
    MetadatosFacturaDto? Metadatos);
