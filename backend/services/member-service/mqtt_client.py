import paho.mqtt.client as mqtt
import json
import logging

logger = logging.getLogger(__name__)

class MQTTClient:
    def __init__(self, broker_address, port, client_id):
        self.broker_address = broker_address
        self.port = port
        self.client_id = client_id
        self.client = mqtt.Client(client_id=client_id)
        
        # Set callbacks
        self.client.on_connect = self._on_connect
        self.client.on_message = self._on_message
        self.client.on_disconnect = self._on_disconnect
    
    def _on_connect(self, client, userdata, flags, rc):
        """Callback for when the client connects to the broker"""
        if rc == 0:
            logger.info(f"Connected to MQTT broker at {self.broker_address}:{self.port}")
        else:
            logger.error(f"Failed to connect, return code {rc}")
    
    def _on_message(self, client, userdata, msg):
        """Callback for when a message is received"""
        try:
            topic = msg.topic
            payload = json.loads(msg.payload.decode())
            logger.info(f"Received message on topic {topic}: {payload}")
            # Handle messages based on topic
            self._handle_message(topic, payload)
        except Exception as e:
            logger.error(f"Error processing message: {e}")
    
    def _on_disconnect(self, client, userdata, rc):
        """Callback for when the client disconnects"""
        if rc != 0:
            logger.warning(f"Unexpected disconnection, return code {rc}")
    
    def _handle_message(self, topic, payload):
        """Handle received messages based on topic"""
        # Implement message handling logic here
        pass
    
    def connect(self):
        """Connect to the MQTT broker"""
        try:
            self.client.connect(self.broker_address, self.port, 60)
            self.client.loop_start()
            logger.info("MQTT client loop started")
        except Exception as e:
            logger.error(f"Failed to connect to MQTT broker: {e}")
            raise
    
    def disconnect(self):
        """Disconnect from the MQTT broker"""
        self.client.loop_stop()
        self.client.disconnect()
        logger.info("Disconnected from MQTT broker")
    
    def publish(self, topic, message):
        """Publish a message to a topic"""
        try:
            payload = json.dumps(message)
            result = self.client.publish(topic, payload, qos=1)
            if result.rc == mqtt.MQTT_ERR_SUCCESS:
                logger.info(f"Published message to topic {topic}")
            else:
                logger.error(f"Failed to publish message, return code {result.rc}")
        except Exception as e:
            logger.error(f"Error publishing message: {e}")
    
    def subscribe(self, topic):
        """Subscribe to a topic"""
        try:
            self.client.subscribe(topic, qos=1)
            logger.info(f"Subscribed to topic {topic}")
        except Exception as e:
            logger.error(f"Error subscribing to topic: {e}")
