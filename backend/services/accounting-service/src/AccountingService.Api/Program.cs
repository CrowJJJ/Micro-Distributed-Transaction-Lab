using AccountingService.Application.Handlers;
using AccountingService.Domain.Repositories;
using AccountingService.Infrastructure.Messaging;
using AccountingService.Infrastructure.Persistence;
using AccountingService.Infrastructure.Repositories;
using Microsoft.EntityFrameworkCore;
using MQTTnet;
using MQTTnet.Client;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Database
builder.Services.AddDbContext<AccountingDbContext>(options =>
    options.UseInMemoryDatabase("AccountingDb")); // 使用 InMemory DB 進行 POC

// Repositories
builder.Services.AddScoped<ITransactionRepository, TransactionRepository>();

// MediatR
builder.Services.AddMediatR(cfg => 
    cfg.RegisterServicesFromAssembly(typeof(PrepareTransactionHandler).Assembly));

// MQTT
builder.Services.AddSingleton<IMqttClient>(sp => new MqttFactory().CreateMqttClient());
builder.Services.AddSingleton<MqttMessageHandler>();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseAuthorization();
app.MapControllers();

// Initialize MQTT connection
var mqttHandler = app.Services.GetRequiredService<MqttMessageHandler>();
var brokerAddress = builder.Configuration["Mqtt:BrokerAddress"] ?? "localhost";
await mqttHandler.ConnectAsync(brokerAddress);

app.Run();
