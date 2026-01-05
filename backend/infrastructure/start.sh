#!/bin/bash

# 啟動所有微服務的腳本

echo "🚀 Starting Micro-Distributed-Transaction-Lab..."
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker and try again."
    exit 1
fi

# Navigate to infrastructure directory
cd "$(dirname "$0")"

echo "📦 Building and starting services..."
docker-compose up -d --build

echo ""
echo "⏳ Waiting for services to be healthy..."
sleep 10

echo ""
echo "✅ Services started successfully!"
echo ""
echo "📊 Service Status:"
docker-compose ps

echo ""
echo "🌐 Service URLs:"
echo "  - API Gateway:         http://localhost:8080"
echo "  - Accounting Service:  http://localhost:5000"
echo "  - Member Service:      http://localhost:5001"
echo "  - Booking Service:     http://localhost:5002"
echo "  - RabbitMQ Management: http://localhost:15672 (guest/guest)"
echo ""
echo "📝 View logs with: docker-compose logs -f [service-name]"
echo "🛑 Stop services with: docker-compose down"
