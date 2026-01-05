# API Gateway (Go)

基於 Gin 框架實作的 API Gateway，負責路由請求到各個微服務並透過 MQTT 協調分散式交易。

## 核心功能

- **請求路由**: 統一入口，路由到不同微服務
- **分散式交易協調**: 發起 2PC 交易流程
- **MQTT 通訊**: 透過輕量級協議與服務通訊

## 技術棧

- Go 1.21+
- Gin Web Framework
- Eclipse Paho MQTT Client

## 快速開始

```bash
# 安裝依賴
go mod download

# 執行服務
go run cmd/main.go
```

## API 端點

- `GET /health` - 健康檢查
- `POST /api/transactions/start` - 發起分散式交易
- `GET /api/transactions/:id` - 查詢交易狀態
- `POST /api/members/register` - 會員註冊（轉發）
- `POST /api/bookings/create` - 建立預訂（轉發）

## 環境變數

- `MQTT_BROKER`: MQTT Broker 地址 (預設: `tcp://localhost:1883`)
- `PORT`: 服務埠號 (預設: `8080`)
