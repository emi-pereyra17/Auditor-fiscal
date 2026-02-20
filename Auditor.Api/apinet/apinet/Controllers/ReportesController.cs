using apinet.DTOs;
using apinet.Services;
using Microsoft.AspNetCore.Mvc;

namespace apinet.Controllers;

[ApiController]
[Route("api/[controller]")]
[Produces("application/json")]
public class ReportesController : ControllerBase
{
    private readonly IAuditoriaFacturaService _auditoriaFacturaService;

    public ReportesController(IAuditoriaFacturaService auditoriaFacturaService)
    {
        _auditoriaFacturaService = auditoriaFacturaService;
    }

    [HttpGet("libro-iva-compras")]
    [ProducesResponseType(typeof(IReadOnlyList<FilaLibroIvaComprasDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<FilaLibroIvaComprasDto>>> LibroIvaCompras(
        [FromQuery] string? desde,
        [FromQuery] string? hasta,
        CancellationToken cancellationToken)
    {
        DateTime? desdeDt = null;
        DateTime? hastaDt = null;
        if (!string.IsNullOrWhiteSpace(desde) && DateTime.TryParse(desde, out var d))
            desdeDt = d.Date;
        if (!string.IsNullOrWhiteSpace(hasta) && DateTime.TryParse(hasta, out var h))
            hastaDt = h.Date;

        var list = await _auditoriaFacturaService.ObtenerLibroIvaComprasAsync(desdeDt, hastaDt, cancellationToken);
        return Ok(list);
    }
}
