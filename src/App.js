import React, { useEffect, useState } from "react";
import mqtt from "mqtt";

function App() {
  const [log, setLog] = useState([]);
  const [received, setReceived] = useState([]);

  useEffect(() => {
  const client = mqtt.connect("wss://test.mosquitto.org:8081");

  client.on("connect", () => {
    addLog("✅ Connected to MQTT broker");
    client.subscribe("iot/sensors");
  });

  client.on("message", (topic, message) => {
    try {
      setReceived((prev) => [...prev, JSON.parse(message.toString())]);
    } catch (e) {
      console.error("Invalid JSON", e);
    }
  });

  // Send simulated data every 5 seconds
  const interval = setInterval(() => {
    if (client.connected) {
      const messages = [
        generateTemperature(),
        generateMotion(),
        generateAir()
      ];

      messages.forEach((msg) => {
        client.publish("iot/sensors", JSON.stringify(msg));
      });
    }
  }, 5000);

  // ✅ Refresh UI every 5 seconds
  const uiRefresh = setInterval(() => {
    setReceived((prev) => [...prev]);
  }, 5000);

  return () => {
    clearInterval(interval);
    clearInterval(uiRefresh);
    client.end();
  };
}, []);


  const addLog = (text) => {
    setLog((prev) => [...prev, text]);
  };

  // Sensor simulators
  const generateTemperature = () => ({
  device_id: "temp_sensor_01",
  temperature: Number((Math.random() * 10 + 20).toFixed(2)),
  humidity: Number((Math.random() * 40 + 40).toFixed(2)),
  timestamp: new Date().toLocaleString()   // ✅ Local time
});

const generateMotion = () => ({
  device_id: "motion_sensor_01",
  motion_detected: Math.random() > 0.7 ? 1 : 0,
  timestamp: new Date().toLocaleString()   // ✅ Local time
});

const generateAir = () => ({
  device_id: "air_sensor_01",
  pm25: Math.floor(Math.random() * 50) + 5,
  voc: Math.floor(Math.random() * 450) + 50,
  timestamp: new Date().toLocaleString()   // ✅ Local time
});


  return (
    <div style={{ padding: 25, fontFamily: "Arial" }}>
      <h2>IoT MQTT Sensor Dashboard</h2>
      <p>Broker: <b>test.mosquitto.org</b> | Topic: <b>iot/sensors</b></p>

      {/* Live table of received sensor JSON */}
      <h3>Live Sensor Data</h3>
      <table border="1" cellPadding="7" style={{ width: "100%", marginBottom: "20px" }}>
        <thead>
          <tr>
            <th>Device</th>
            <th>Temperature</th>
            <th>Humidity</th>
            <th>Motion</th>
            <th>PM2.5</th>
            <th>VOC</th>
            <th>Timestamp</th>
          </tr>
        </thead>
        <tbody>
          {received.map((sensor, index) => (
            <tr key={index}>
              <td>{sensor.device_id}</td>
              <td>{sensor.temperature ?? "-"}</td>
              <td>{sensor.humidity ?? "-"}</td>
              <td>{sensor.motion_detected ?? "-"}</td>
              <td>{sensor.pm25 ?? "-"}</td>
              <td>{sensor.voc ?? "-"}</td>
              <td>{sensor.timestamp}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Log console */}
      <h3>Event Log</h3>
      <div style={{
        background: "#111",
        color: "#0f0",
        padding: 15,
        height: 250,
        overflowY: "scroll",
        fontSize: 14
      }}>
        {log.map((entry, i) => <div key={i}>{entry}</div>)}
      </div>
    </div>
  );
}

export default App;
