using apinet.DTOs;
using apinet.Services;
using Microsoft.AspNetCore.Mvc;

namespace apinet.Controllers;

[ApiController]
[Route("api/[controller]")]
[Produces("application/json")]
public class DashboardController : ControllerBase
{
    private readonly IAuditoriaFacturaService _auditoriaFacturaService;

    public DashboardController(IAuditoriaFacturaService auditoriaFacturaService)
    {
        _auditoriaFacturaService = auditoriaFacturaService;
    }

    [HttpGet("gastos-por-categoria")]
    [ProducesResponseType(typeof(IReadOnlyList<GastosPorCategoriaDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<GastosPorCategoriaDto>>> GastosPorCategoria(CancellationToken cancellationToken)
    {
        var list = await _auditoriaFacturaService.ObtenerGastosPorCategoriaAsync(cancellationToken);
        return Ok(list);
    }

    [HttpGet("gastos-por-proveedor")]
    [ProducesResponseType(typeof(IReadOnlyList<GastosPorProveedorDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<GastosPorProveedorDto>>> GastosPorProveedor(CancellationToken cancellationToken)
    {
        var list = await _auditoriaFacturaService.ObtenerGastosPorProveedorAsync(cancellationToken);
        return Ok(list);
    }
}
