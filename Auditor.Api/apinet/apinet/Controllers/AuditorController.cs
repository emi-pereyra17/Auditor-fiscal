using apinet.DTOs;
using apinet.Services;
using Microsoft.AspNetCore.Mvc;

namespace apinet.Controllers;

[ApiController]
[Route("api/[controller]")]
[Produces("application/json")]
public class AuditorController : ControllerBase
{
    private readonly IFacturaService _facturaService;
    private readonly IAuditoriaFacturaService _auditoriaFacturaService;
    private readonly ILogger<AuditorController> _logger;

    public AuditorController(
        IFacturaService facturaService,
        IAuditoriaFacturaService auditoriaFacturaService,
        ILogger<AuditorController> logger)
    {
        _facturaService = facturaService;
        _auditoriaFacturaService = auditoriaFacturaService;
        _logger = logger;
    }

    [HttpPost("subir")]
    [IgnoreAntiforgeryToken]
    [DisableRequestSizeLimit]
    [RequestFormLimits(MultipartBodyLengthLimit = 10 * 1024 * 1024)]
    [ProducesResponseType(typeof(SubirFacturaResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult<SubirFacturaResponse>> SubirFactura(
        IFormFile file,
        CancellationToken cancellationToken)
    {
        if (file is null || file.Length == 0)
        {
            _logger.LogWarning("SubirFactura llamado sin archivo válido.");
            return BadRequest("Debes subir un archivo válido.");
        }

        try
        {
            var response = await _facturaService.SubirFacturaAsync(file, cancellationToken);
            _logger.LogInformation("Factura subida: {FileName}, URL: {Url}", file.FileName, response.Url);
            return Ok(response);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error al subir factura: {FileName}", file.FileName);
            return Problem(
                detail: ex.Message,
                statusCode: StatusCodes.Status500InternalServerError,
                title: "Error interno al procesar la factura.");
        }
    }

    [HttpGet("documentos")]
    [ProducesResponseType(typeof(IReadOnlyList<DocumentoAuditoriaDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<DocumentoAuditoriaDto>>> ListarDocumentos(CancellationToken cancellationToken)
    {
        var list = await _auditoriaFacturaService.ListarDocumentosAsync(cancellationToken);
        return Ok(list);
    }

    [HttpPatch("documentos/{id}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<IActionResult> ActualizarMetadatos(string id, [FromBody] MetadatosFacturaDto metadatos, CancellationToken cancellationToken)
    {
        if (metadatos is null)
            return BadRequest("Cuerpo inválido.");
        try
        {
            await _auditoriaFacturaService.ActualizarMetadatosAsync(id, metadatos, cancellationToken);
            return NoContent();
        }
        catch (ArgumentException)
        {
            return BadRequest("Id de documento inválido.");
        }
        catch (InvalidOperationException)
        {
            return NotFound();
        }
        catch (HttpRequestException ex)
        {
            _logger.LogError(ex, "Error de red al actualizar documento {Id}", id);
            return Problem(
                detail: ex.Message,
                statusCode: StatusCodes.Status500InternalServerError,
                title: "Error al guardar en la base de datos.");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error inesperado al actualizar documento {Id}", id);
            return Problem(
                detail: ex.Message,
                statusCode: StatusCodes.Status500InternalServerError,
                title: "Error al guardar los datos.");
        }
    }
}
