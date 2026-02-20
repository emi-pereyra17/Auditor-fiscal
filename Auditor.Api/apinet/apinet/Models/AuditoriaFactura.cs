using Supabase.Postgrest.Attributes;
using Supabase.Postgrest.Models;

namespace apinet.Models;

[Table("auditoria_facturas")]
public class AuditoriaFactura : BaseModel
{
    [PrimaryKey("id", false)]
    [Column("id")]
    public long Id { get; set; }

    [Column("comercio")]
    public string? Comercio { get; set; }

    [Column("fecha")]
    public DateTime? Fecha { get; set; }

    [Column("total")]
    public decimal Total { get; set; }

    [Column("impuestos")]
    public decimal Impuestos { get; set; }

    [Column("categoria")]
    public string? Categoria { get; set; }

    [Column("url_factura")]
    public string UrlFactura { get; set; } = string.Empty;

    [Column("procesado_el")]
    public DateTime? ProcesadoEl { get; set; }

    [Column("tipo_comprobante")]
    public string? TipoComprobante { get; set; }

    [Column("letra")]
    public string? Letra { get; set; }

    [Column("punto_venta")]
    public string? PuntoVenta { get; set; }

    [Column("numero_comprobante")]
    public string? NumeroComprobante { get; set; }

    [Column("numero_operacion")]
    public string? NumeroOperacion { get; set; }

    [Column("cae")]
    public string? Cae { get; set; }

    [Column("vencimiento_cae")]
    public DateTime? VencimientoCae { get; set; }

    [Column("hora")]
    public string? Hora { get; set; }

    [Column("fecha_emision")]
    public DateTime? FechaEmision { get; set; }

    [Column("fecha_vencimiento")]
    public DateTime? FechaVencimiento { get; set; }

    [Column("razon_social")]
    public string? RazonSocial { get; set; }

    [Column("domicilio")]
    public string? Domicilio { get; set; }

    [Column("localidad")]
    public string? Localidad { get; set; }

    [Column("provincia")]
    public string? Provincia { get; set; }

    [Column("codigo_postal")]
    public string? CodigoPostal { get; set; }

    [Column("condicion_iva")]
    public string? CondicionIva { get; set; }

    [Column("cuit")]
    public string? Cuit { get; set; }

    [Column("ingresos_brutos")]
    public string? IngresosBrutos { get; set; }

    [Column("inicio_actividad")]
    public string? InicioActividad { get; set; }

    [Column("razon_social_receptor")]
    public string? RazonSocialReceptor { get; set; }

    [Column("domicilio_receptor")]
    public string? DomicilioReceptor { get; set; }

    [Column("cuit_receptor")]
    public string? CuitReceptor { get; set; }

    [Column("condicion_iva_receptor")]
    public string? CondicionIvaReceptor { get; set; }

    [Column("titular")]
    public string? Titular { get; set; }

    [Column("tipo_pago")]
    public string? TipoPago { get; set; }

    [Column("numero_cbu")]
    public string? NumeroCbu { get; set; }

    [Column("numero_tarjeta_enmascarado")]
    public string? NumeroTarjetaEnmascarado { get; set; }

    [Column("moneda")]
    public string? Moneda { get; set; }

    [Column("importe")]
    public decimal? Importe { get; set; }

    [Column("condicion_venta")]
    public string? CondicionVenta { get; set; }

    [Column("domicilio_producto_servicio")]
    public string? DomicilioProductoServicio { get; set; }

    [Column("cantidad")]
    public decimal? Cantidad { get; set; }

    [Column("precio_unitario")]
    public decimal? PrecioUnitario { get; set; }

    [Column("codigo_producto")]
    public string? CodigoProducto { get; set; }

    [Column("descripcion_producto")]
    public string? DescripcionProducto { get; set; }

    [Column("subtotal")]
    public decimal? Subtotal { get; set; }

    [Column("otros_tributos")]
    public decimal? OtrosTributos { get; set; }
}
