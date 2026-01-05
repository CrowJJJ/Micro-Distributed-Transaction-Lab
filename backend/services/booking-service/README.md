# Booking Service (Node.js)

基於 Express 框架實作的預訂微服務，負責處理預訂管理功能，並透過 MQTT 發布預訂事件。

## 核心功能

- **建立預訂**: 新增預訂記錄
- **查詢預訂**: 查詢預訂資訊
- **更新狀態**: 更新預訂狀態
- **取消預訂**: 取消現有預訂
- **事件發布**: 透過 MQTT 發布預訂相關事件

## 技術棧

- Node.js 18+
- Express 4.18
- MQTT.js 5.3

## 快速開始

```bash
# 安裝依賴
npm install

# 設定環境變數
cp .env.example .env

# 執行服務
npm start

# 開發模式（自動重啟）
npm run dev
```

## API 端點

- `GET /health` - 健康檢查
- `POST /api/bookings/create` - 建立預訂
- `GET /api/bookings/:id` - 查詢預訂
- `GET /api/bookings` - 列出所有預訂
- `PATCH /api/bookings/:id/status` - 更新預訂狀態
- `DELETE /api/bookings/:id` - 取消預訂

## 環境變數

- `MQTT_BROKER`: MQTT Broker 地址 (預設: `mqtt://localhost:1883`)
- `PORT`: 服務埠號 (預設: `5002`)
