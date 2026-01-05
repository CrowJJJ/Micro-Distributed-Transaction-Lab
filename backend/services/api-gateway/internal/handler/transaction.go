package handler

import (
	"api-gateway/internal/mqtt"
	"encoding/json"
	"log"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

type TransactionHandler struct {
	mqttClient *mqtt.MQTTClient
}

func NewTransactionHandler(mqttClient *mqtt.MQTTClient) *TransactionHandler {
	return &TransactionHandler{
		mqttClient: mqttClient,
	}
}

type TransactionRequest struct {
	Amount      float64 `json:"amount" binding:"required"`
	Description string  `json:"description" binding:"required"`
}

type TransactionResponse struct {
	TransactionID string    `json:"transaction_id"`
	Status        string    `json:"status"`
	CreatedAt     time.Time `json:"created_at"`
}

// StartTransaction 發起分散式交易
func (h *TransactionHandler) StartTransaction(c *gin.Context) {
	var req TransactionRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// 產生交易 ID
	transactionID := uuid.New().String()

	// 準備交易訊息
	message := map[string]interface{}{
		"transaction_id": transactionID,
		"amount":         req.Amount,
		"description":    req.Description,
		"timestamp":      time.Now(),
	}

	payload, err := json.Marshal(message)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to serialize message"})
		return
	}

	// 發布到 MQTT (第一階段：Prepare)
	if err := h.mqttClient.Publish("accounting/prepare", payload); err != nil {
		log.Printf("Failed to publish message: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to publish transaction"})
		return
	}

	log.Printf("Transaction %s initiated", transactionID)

	c.JSON(http.StatusOK, TransactionResponse{
		TransactionID: transactionID,
		Status:        "preparing",
		CreatedAt:     time.Now(),
	})
}

// GetTransactionStatus 查詢交易狀態
func (h *TransactionHandler) GetTransactionStatus(c *gin.Context) {
	transactionID := c.Param("id")

	// TODO: 從狀態儲存查詢實際狀態
	c.JSON(http.StatusOK, gin.H{
		"transaction_id": transactionID,
		"status":         "unknown",
		"message":        "Status retrieval not yet implemented",
	})
}
