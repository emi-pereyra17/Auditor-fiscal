using System.Text;
using System.Text.Json;
using apinet.Models;
using apinet.Repositories;
using RabbitMQ.Client;

namespace apinet.Data;

public class RabbitMQEventPublisher : IEventPublisher
{
    private readonly string _url;
    private readonly string _queueName;

    public RabbitMQEventPublisher(IConfiguration configuration)
    {
        _url = configuration["RabbitMQ:Url"] ?? throw new InvalidOperationException("RabbitMQ:Url no configurado.");
        _queueName = configuration["RabbitMQ:QueueName"] ?? "AuditorQueue";
    }

    public async Task PublishFacturaAsync(FacturaEvent facturaEvent, CancellationToken cancellationToken = default)
    {
        var factory = new ConnectionFactory { Uri = new Uri(_url) };

        await using var connection = await factory.CreateConnectionAsync();
        await using var channel = await connection.CreateChannelAsync();

        await channel.QueueDeclareAsync(
            queue: _queueName,
            durable: true,
            exclusive: false,
            autoDelete: false);

        var json = JsonSerializer.Serialize(facturaEvent);
        var body = Encoding.UTF8.GetBytes(json);

        await channel.BasicPublishAsync(
            exchange: string.Empty,
            routingKey: _queueName,
            body: body);
    }
}
