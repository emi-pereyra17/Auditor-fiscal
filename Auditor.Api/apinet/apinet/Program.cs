using apinet.Data;
using apinet.Repositories;
using apinet.Services;
using Supabase;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddScoped<Supabase.Client>(sp =>
{
    var config = sp.GetRequiredService<IConfiguration>();
    return new Supabase.Client(
        config["Supabase:Url"]!,
        config["Supabase:Key"]!,
        new SupabaseOptions { AutoConnectRealtime = true });
});

builder.Services.AddHttpClient();

builder.Services.AddScoped<IStorageRepository, SupabaseStorageRepository>();
builder.Services.AddScoped<IEventPublisher, RabbitMQEventPublisher>();
builder.Services.AddScoped<IAuditoriaFacturaRepository, AuditoriaFacturaRepository>();

builder.Services.AddScoped<IFacturaService, FacturaService>();
builder.Services.AddScoped<IAuditoriaFacturaService, AuditoriaFacturaService>();

builder.Services.AddControllers();

builder.Services.AddOpenApi();

builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.WithOrigins(
                builder.Configuration["Cors:AllowedOrigins"]?.Split(';', StringSplitOptions.RemoveEmptyEntries) ??
                new[] { "http://localhost:3000" })
            .AllowAnyMethod()
            .AllowAnyHeader();
    });
});

var app = builder.Build();

var supabaseUrl = app.Configuration["Supabase:Url"] ?? "";
var supabaseKey = app.Configuration["Supabase:Key"] ?? "";
if (string.IsNullOrWhiteSpace(supabaseKey) ||
    supabaseUrl.Contains("TU_PROYECTO", StringComparison.OrdinalIgnoreCase) ||
    supabaseUrl.Contains("your-project", StringComparison.OrdinalIgnoreCase))
{
    throw new InvalidOperationException(
        "Supabase no está configurado. Para desarrollo local, ejecuta en esta carpeta (apinet):\n" +
        "  dotnet user-secrets set \"Supabase:Url\" \"https://TU-PROYECTO-REAL.supabase.co\"\n" +
        "  dotnet user-secrets set \"Supabase:Key\" \"tu_anon_key\"\n" +
        "  dotnet user-secrets set \"RabbitMQ:Url\" \"amqps://user:password@host/vhost\"");
}

if (app.Environment.IsDevelopment())
    app.MapOpenApi();

app.UseCors();
if (!app.Environment.IsDevelopment())
    app.UseHttpsRedirection();
app.MapControllers();

app.Run();
