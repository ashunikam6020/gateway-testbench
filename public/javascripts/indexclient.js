// -------------------- SOCKET CONNECT --------------------
var socket = io.connect();

socket.on('connect', function () {
    console.log('Connected to Server =', socket.connected);
    socket.emit('test', JSON.stringify({ test: "ok" }));
});

// -------------------- MAIN RESPONSE FROM SERVER --------------------
socket.on('response', function (msg) {
    console.log("Response:", msg);

    let parsed = JSON.parse(msg);

    if (parsed.raw) {
        const liveData = document.getElementById("live-data");
        if (liveData) liveData.innerText = parsed.raw;
    }

    updateTestUI(parsed.test, parsed.status, parsed.message);
});

// -------------------- TEST UI UPDATE HANDLER --------------------
function updateTestUI(testName, status, message) {
    if (!testName) return;

    const upperName = testName.toUpperCase();
    const statusId = upperName + "_status";
    const statusBox = document.getElementById(statusId);

    // ---------- CASE 1: PASS/FAIL boxes (WS, PCF1, MAC, etc.) ----------
    if (statusBox) {
        if (status == 1) {
            statusBox.innerText = "PASS";
            statusBox.className = "status status-pass";
        } else if (status == 2) {
            statusBox.innerText = "FAIL";
            statusBox.className = "status status-fail";
        } else {
            statusBox.innerText = "";
            statusBox.className = "status status-default";
        }
        return;
    }
    

    // ---------- CASE 2: 8-BAR INPUT / OUTPUT ----------
    const barGroup = document.querySelector(`#${upperName}.bar-group, #${upperName} .bar-group`);

    if (barGroup && Array.isArray(status)) {
        const bars = barGroup.querySelectorAll(".bar");

        bars.forEach((bar, i) => {
            if (status[i] === PASS) {
                bar.style.backgroundColor = "green";
            } else if (status[i] === FAIL || status[i] === INVALID_COMMAND) {
                bar.style.backgroundColor = "red";
            } else {
                bar.style.backgroundColor = "grey";
            }
        });
    }

    // ---------- Optional message output ----------
    if (message) {
        const msgBox = document.getElementById(upperName + "_msg");
        if (msgBox) msgBox.innerText = message;
    }
}

// -------------------- PORT STATUS --------------------
socket.on("serial_status", (data) => {
    console.log("Port Status:", data);
    setComStatus(data.status === "connected", data.port);
});

// -------------------- BUTTON COMMAND HANDLER --------------------
function sendCommand(buttonName) {
    socket.emit("command", JSON.stringify({ button: buttonName }));
}

const commands = [
    "all","ws","pcf1","pcf2","input","output",
    "rs485","rs232","rtc","ethernet",
    "mqtt","mac","rgb","wifi","pcf3"
];

commands.forEach(cmd => {
    window[cmd + "button"] = () => sendCommand(cmd);
});

// -------------------- PORT SELECT --------------------
function selectport(port) {
    const dropdown = document.querySelector(".dropbtn");
    if (dropdown) dropdown.innerText = port;
    socket.emit("selectport", JSON.stringify({ port: port }));
}

// -------------------- COM STATUS UI --------------------
function setComStatus(isConnected, portName) {
    const btn = document.getElementById("comBtn");
    if (!btn) return;

    if (isConnected) {
        btn.classList.remove("com-btn-red");
        btn.classList.add("com-btn-green");
        btn.innerText = portName || "Connected";
    } else {
        btn.classList.remove("com-btn-green");
        btn.classList.add("com-btn-red");
        btn.innerText = portName || "Disconnected";
    }
}
