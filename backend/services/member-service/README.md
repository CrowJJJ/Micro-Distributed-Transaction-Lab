# Member Service (Python)

基於 Flask 框架實作的會員微服務，負責會員註冊與管理功能，並透過 MQTT 發布會員事件。

## 核心功能

- **會員註冊**: 建立新會員帳號
- **會員查詢**: 查詢會員資訊
- **事件發布**: 透過 MQTT 發布會員相關事件

## 技術棧

- Python 3.9+
- Flask 3.0
- Paho MQTT Client

## 快速開始

```bash
# 安裝依賴
pip install -r requirements.txt

# 設定環境變數
cp .env.example .env

# 執行服務
python app.py
```

## API 端點

- `GET /health` - 健康檢查
- `POST /api/members/register` - 註冊會員
- `GET /api/members/:id` - 查詢會員
- `GET /api/members` - 列出所有會員

## 環境變數

- `MQTT_BROKER`: MQTT Broker 地址 (預設: `localhost`)
- `MQTT_PORT`: MQTT Broker 埠號 (預設: `1883`)
- `PORT`: 服務埠號 (預設: `5001`)
