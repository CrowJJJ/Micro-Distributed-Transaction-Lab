# 微服務分散式交易實驗室 - 基礎設施

本目錄包含所有基礎設施相關的配置文件與腳本。

## Docker Compose 架構

```
Infrastructure/
├── docker-compose.yml      # 主要服務編排
├── rabbitmq/              # RabbitMQ 配置
└── monitoring/            # 監控配置（未來實作）
```

## 服務列表

| 服務名稱 | 埠號 | 說明 |
|---------|------|------|
| RabbitMQ (MQTT) | 1883 | MQTT Broker |
| RabbitMQ Management | 15672 | 管理介面 |
| API Gateway | 8080 | 統一入口 |
| Accounting Service | 5000 | 會計服務 |
| Member Service | 5001 | 會員服務 |
| Booking Service | 5002 | 預訂服務 |

## 快速啟動

```bash
# 啟動所有服務
docker-compose up -d

# 查看服務狀態
docker-compose ps

# 查看服務日誌
docker-compose logs -f [service-name]

# 停止所有服務
docker-compose down

# 清理所有資料
docker-compose down -v
```

## RabbitMQ 管理介面

- URL: http://localhost:15672
- 預設帳號: guest
- 預設密碼: guest

## 健康檢查

```bash
# API Gateway
curl http://localhost:8080/health

# Accounting Service
curl http://localhost:5000/api/transactions/health

# Member Service
curl http://localhost:5001/health

# Booking Service
curl http://localhost:5002/health
```

## 網路架構

所有服務運行在 `microservices-network` 橋接網路中，可透過服務名稱互相通訊。

## 資料持久化

- RabbitMQ 資料儲存在 `rabbitmq_data` volume 中
- 其他服務使用 in-memory 儲存（POC 階段）
