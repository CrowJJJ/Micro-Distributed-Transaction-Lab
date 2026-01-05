package mqtt

import (
	"fmt"
	"log"
	"time"

	mqtt "github.com/eclipse/paho.mqtt.golang"
)

type MQTTClient struct {
	client   mqtt.Client
	brokerAddr string
	clientID   string
}

func NewMQTTClient(brokerAddr, clientID string) *MQTTClient {
	return &MQTTClient{
		brokerAddr: brokerAddr,
		clientID:   clientID,
	}
}

func (m *MQTTClient) Connect() error {
	opts := mqtt.NewClientOptions()
	opts.AddBroker(m.brokerAddr)
	opts.SetClientID(m.clientID)
	opts.SetCleanSession(true)
	opts.SetConnectTimeout(time.Second * 5)
	opts.SetAutoReconnect(true)

	opts.SetConnectionLostHandler(func(client mqtt.Client, err error) {
		log.Printf("Connection lost: %v", err)
	})

	opts.SetOnConnectHandler(func(client mqtt.Client) {
		log.Println("MQTT connection established")
	})

	m.client = mqtt.NewClient(opts)

	if token := m.client.Connect(); token.Wait() && token.Error() != nil {
		return fmt.Errorf("failed to connect: %w", token.Error())
	}

	return nil
}

func (m *MQTTClient) Publish(topic string, payload []byte) error {
	token := m.client.Publish(topic, 1, false, payload)
	token.Wait()
	return token.Error()
}

func (m *MQTTClient) Subscribe(topic string, callback mqtt.MessageHandler) error {
	token := m.client.Subscribe(topic, 1, callback)
	token.Wait()
	return token.Error()
}

func (m *MQTTClient) Disconnect() {
	m.client.Disconnect(250)
	log.Println("MQTT client disconnected")
}
