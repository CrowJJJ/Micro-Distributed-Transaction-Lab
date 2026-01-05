const mqtt = require('mqtt');

class MQTTClient {
  constructor() {
    this.client = null;
    this.messageHandlers = new Map();
  }

  connect(brokerUrl) {
    this.client = mqtt.connect(brokerUrl, {
      clientId: 'booking-service',
      clean: true,
      reconnectPeriod: 1000
    });

    this.client.on('connect', () => {
      console.log(`Connected to MQTT broker at ${brokerUrl}`);
    });

    this.client.on('message', (topic, message) => {
      try {
        const payload = JSON.parse(message.toString());
        console.log(`Received message on topic ${topic}:`, payload);
        
        // Call registered handlers
        const handler = this.messageHandlers.get(topic);
        if (handler) {
          handler(payload);
        }
      } catch (error) {
        console.error('Error processing message:', error);
      }
    });

    this.client.on('error', (error) => {
      console.error('MQTT client error:', error);
    });

    this.client.on('offline', () => {
      console.log('MQTT client is offline');
    });

    this.client.on('reconnect', () => {
      console.log('MQTT client reconnecting...');
    });
  }

  subscribe(topic, handler) {
    if (this.client) {
      this.client.subscribe(topic, (err) => {
        if (err) {
          console.error(`Failed to subscribe to ${topic}:`, err);
        } else {
          console.log(`Subscribed to topic: ${topic}`);
          if (handler) {
            this.messageHandlers.set(topic, handler);
          }
        }
      });
    }
  }

  publish(topic, message) {
    if (this.client) {
      const payload = JSON.stringify(message);
      this.client.publish(topic, payload, { qos: 1 }, (err) => {
        if (err) {
          console.error(`Failed to publish to ${topic}:`, err);
        } else {
          console.log(`Published message to topic: ${topic}`);
        }
      });
    }
  }

  disconnect() {
    if (this.client) {
      this.client.end();
      console.log('MQTT client disconnected');
    }
  }
}

module.exports = new MQTTClient();
