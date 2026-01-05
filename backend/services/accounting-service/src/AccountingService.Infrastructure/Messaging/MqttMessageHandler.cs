namespace AccountingService.Infrastructure.Messaging;

using MQTTnet;
using MQTTnet.Client;
using System.Text.Json;

/// <summary>
/// MQTT 訊息處理服務
/// </summary>
public class MqttMessageHandler
{
    private readonly IMqttClient _mqttClient;
    private readonly ILogger<MqttMessageHandler> _logger;
    private readonly IServiceProvider _serviceProvider;

    public MqttMessageHandler(
        IMqttClient mqttClient,
        ILogger<MqttMessageHandler> logger,
        IServiceProvider serviceProvider)
    {
        _mqttClient = mqttClient;
        _logger = logger;
        _serviceProvider = serviceProvider;
    }

    public async Task ConnectAsync(string brokerAddress, int port = 1883)
    {
        var options = new MqttClientOptionsBuilder()
            .WithTcpServer(brokerAddress, port)
            .WithClientId("accounting-service")
            .WithCleanSession()
            .Build();

        _mqttClient.ApplicationMessageReceivedAsync += HandleMessageAsync;

        await _mqttClient.ConnectAsync(options);
        _logger.LogInformation("Connected to MQTT broker at {Broker}:{Port}", brokerAddress, port);

        // 訂閱主題
        await _mqttClient.SubscribeAsync("accounting/prepare");
        await _mqttClient.SubscribeAsync("accounting/commit");
        await _mqttClient.SubscribeAsync("accounting/rollback");

        _logger.LogInformation("Subscribed to accounting topics");
    }

    private async Task HandleMessageAsync(MqttApplicationMessageReceivedEventArgs args)
    {
        var topic = args.ApplicationMessage.Topic;
        var payload = System.Text.Encoding.UTF8.GetString(args.ApplicationMessage.PayloadSegment);

        _logger.LogInformation("Received message on topic {Topic}: {Payload}", topic, payload);

        try
        {
            // 根據主題路由訊息
            // 這裡可以實作具體的訊息處理邏輯
            await Task.CompletedTask;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error handling message on topic {Topic}", topic);
        }
    }

    public async Task PublishAsync(string topic, object message)
    {
        var payload = JsonSerializer.Serialize(message);
        var mqttMessage = new MqttApplicationMessageBuilder()
            .WithTopic(topic)
            .WithPayload(payload)
            .WithQualityOfServiceLevel(MQTTnet.Protocol.MqttQualityOfServiceLevel.AtLeastOnce)
            .Build();

        await _mqttClient.PublishAsync(mqttMessage);
        _logger.LogInformation("Published message to topic {Topic}", topic);
    }
}
