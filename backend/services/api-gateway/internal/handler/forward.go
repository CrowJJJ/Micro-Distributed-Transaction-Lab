package handler

import (
	"net/http"

	"github.com/gin-gonic/gin"
)

// ForwardToMemberService forwards requests to the Member service
func ForwardToMemberService(c *gin.Context) {
	// TODO: Implement actual forwarding logic
	c.JSON(http.StatusOK, gin.H{
		"message": "Member service integration pending",
		"service": "member-service",
	})
}

// ForwardToBookingService forwards requests to the Booking service
func ForwardToBookingService(c *gin.Context) {
	// TODO: Implement actual forwarding logic
	c.JSON(http.StatusOK, gin.H{
		"message": "Booking service integration pending",
		"service": "booking-service",
	})
}
