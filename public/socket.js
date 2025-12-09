// --- Connect to WebSocket server ---
const socket = new WebSocket("ws://localhost:3000");

// When WebSocket connects
socket.onopen = () => {
    console.log("✅ WebSocket Connected!");
};

// When backend sends message
socket.onmessage = (event) => {
    console.log("RAW WS Message:", event.data);

    let msg;
    try {
        msg = JSON.parse(event.data);
    } catch (err) {
        console.error("❌ WS JSON Parse Error:", err);
        return;
    }

    // --- Serial Status ---
    if (msg.type === "serialStatus") {
        const statusEl = document.getElementById("serial-status");
        if (statusEl) {
            statusEl.innerText = `Serial: ${msg.value}`;
        }
    }

  // --- Live data from serial port ---
if (msg.type === "live") {
    const liveDiv = document.getElementById("live-data");

    if (liveDiv) {
        // Append new line at the bottom
        liveDiv.innerText += "\n" + msg.value;

        // Auto-scroll to bottom
        liveDiv.scrollTop = liveDiv.scrollHeight;
    
        }
    }
};

// When WebSocket disconnects
socket.onclose = () => {
    console.log("⚠️ WebSocket Disconnected!");
};

// On WebSocket error
socket.onerror = (err) => {
    console.error("❌ WebSocket Error:", err);
};
port.on('open', () => {
    console.log("Serial connected");
    io.emit("serial_connected");
});
port.on('close', () => {
    console.log("Serial disconnected");
    io.emit("serial_disconnected");
});

port.on('error', () => {
    console.log("Serial error");
    io.emit("serial_disconnected");
});
