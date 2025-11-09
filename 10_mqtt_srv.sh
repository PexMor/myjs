#!/bin/bash
#
BD=$HOME/.config/myjs/mosquitto
# Create data, logs, and config directories
mkdir -p $BD/data $BD/logs $BD/config

# Create Mosquitto configuration file
cat > $BD/config/mosquitto.conf <<EOF
# Mosquitto configuration for MQTT and WebSocket support
persistence true
persistence_location /mosquitto/data/
log_dest file /mosquitto/logs/mosquitto.log
log_dest stdout

# Allow anonymous connections (no authentication)
allow_anonymous true

# Standard MQTT listener on port 1883
listener 1883
protocol mqtt

# WebSocket listener on port 8083
listener 8083
protocol websockets
EOF

echo "Starting Mosquitto MQTT broker..."
echo "MQTT port: 1883"
echo "WebSocket port: 8083"

# Start Mosquitto MQTT broker with WebSocket support on port 8083
docker run -d \
  --rm \
  --name myjs-mqtt \
  -p 1883:1883 \
  -p 8083:8083 \
  -v $BD/data:/mosquitto/data \
  -v $BD/logs:/mosquitto/logs \
  -v $BD/config:/mosquitto/config \
  eclipse-mosquitto \
  mosquitto -c /mosquitto/config/mosquitto.conf
