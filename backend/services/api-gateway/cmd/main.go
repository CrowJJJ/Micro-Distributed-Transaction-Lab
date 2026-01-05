package main

import (
	"api-gateway/internal/handler"
	"api-gateway/internal/mqtt"
	"log"
	"os"

	"github.com/gin-gonic/gin"
)

func main() {
	// Initialize MQTT client
	brokerAddr := getEnv("MQTT_BROKER", "tcp://localhost:1883")
	mqttClient := mqtt.NewMQTTClient(brokerAddr, "api-gateway")
	
	if err := mqttClient.Connect(); err != nil {
		log.Fatalf("Failed to connect to MQTT broker: %v", err)
	}
	defer mqttClient.Disconnect()

	log.Println("Connected to MQTT broker successfully")

	// Setup Gin router
	r := gin.Default()

	// Health check
	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{
			"status":  "healthy",
			"service": "api-gateway",
		})
	})

	// Transaction routes
	transactionHandler := handler.NewTransactionHandler(mqttClient)
	api := r.Group("/api")
	{
		api.POST("/transactions/start", transactionHandler.StartTransaction)
		api.GET("/transactions/:id", transactionHandler.GetTransactionStatus)
	}

	// Member routes (forwarding)
	api.POST("/members/register", handler.ForwardToMemberService)

	// Booking routes (forwarding)
	api.POST("/bookings/create", handler.ForwardToBookingService)

	// Start server
	port := getEnv("PORT", "8080")
	log.Printf("API Gateway starting on port %s", port)
	if err := r.Run(":" + port); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}

func getEnv(key, fallback string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return fallback
}
