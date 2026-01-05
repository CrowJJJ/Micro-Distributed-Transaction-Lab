# Accounting Service (.NET 9)

基於 DDD 四層架構實作的會計微服務，負責處理分散式交易的 2PC (Two-Phase Commit) 協議。

## 架構設計

```
AccountingService/
├── Domain/           # 領域層 - 實體與商業邏輯
├── Application/      # 應用層 - 用例與命令處理
├── Infrastructure/   # 基礎設施層 - 資料存取與 MQTT
└── Api/             # 接口層 - Web API 端點
```

## 核心功能

- **2PC 準備階段**: 接收交易請求並進入準備狀態
- **2PC 提交階段**: 確認交易並更新狀態
- **MQTT 訊息處理**: 透過輕量級協議進行服務間通訊

## 技術棧

- .NET 9.0
- MQTTnet 4.3
- MediatR (CQRS pattern)
- Entity Framework Core 9.0 (InMemory)

## 快速開始

```bash
# 還原套件
dotnet restore

# 建置專案
dotnet build

# 執行服務
dotnet run --project src/AccountingService.Api
```

## API 端點

- `POST /api/transactions/prepare` - 準備交易
- `POST /api/transactions/commit` - 提交交易
- `GET /api/transactions/health` - 健康檢查
