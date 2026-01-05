from flask import Flask, request, jsonify
from mqtt_client import MQTTClient
import os
from dotenv import load_dotenv
import logging

load_dotenv()

app = Flask(__name__)
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize MQTT client
mqtt_broker = os.getenv('MQTT_BROKER', 'localhost')
mqtt_port = int(os.getenv('MQTT_PORT', '1883'))
mqtt_client = MQTTClient(mqtt_broker, mqtt_port, 'member-service')

# In-memory storage (for POC)
members = {}

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'service': 'member-service'
    })

@app.route('/api/members/register', methods=['POST'])
def register_member():
    """Register a new member"""
    try:
        data = request.get_json()
        
        if not data or 'email' not in data or 'name' not in data:
            return jsonify({'error': 'Missing required fields'}), 400
        
        member_id = f"M{len(members) + 1:04d}"
        member = {
            'id': member_id,
            'email': data['email'],
            'name': data['name'],
            'status': 'active'
        }
        
        members[member_id] = member
        
        # Publish event to MQTT
        mqtt_client.publish('member/registered', {
            'member_id': member_id,
            'email': data['email'],
            'name': data['name']
        })
        
        logger.info(f"Member {member_id} registered successfully")
        return jsonify(member), 201
        
    except Exception as e:
        logger.error(f"Error registering member: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/members/<member_id>', methods=['GET'])
def get_member(member_id):
    """Get member by ID"""
    member = members.get(member_id)
    if not member:
        return jsonify({'error': 'Member not found'}), 404
    return jsonify(member)

@app.route('/api/members', methods=['GET'])
def list_members():
    """List all members"""
    return jsonify(list(members.values()))

if __name__ == '__main__':
    # Connect to MQTT broker
    mqtt_client.connect()
    
    # Subscribe to relevant topics
    mqtt_client.subscribe('member/+')
    
    port = int(os.getenv('PORT', '5001'))
    logger.info(f"Member Service starting on port {port}")
    app.run(host='0.0.0.0', port=port, debug=True)
