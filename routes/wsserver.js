const logger = require('../utils/logger');
const { DeviceManager } = require('../devices/serialManager');
const { SerialPort } = require('serialport');

let mainsocket = null;
let allowResponse = false;

let device_status = 'disconnected';
let device_port = null;

// ------------------ LIVE PORT LIST ------------------
async function sendLiveport(socket) {
    try {
        const ports = await SerialPort.list();
        const portNames = ports.map(p => p.path);

        socket.emit('live_ports', JSON.stringify({ ports: portNames }));
        logger.appLogger.log('info', 'Sent live ports to client: ' + portNames);
    } catch (error) {
        logger.appLogger.log('error', 'Error fetching serial ports: ' + error.message);
    }
}



// ------------------ SOCKET PROCESS ------------------
function ProcessSocket(socket) {

    mainsocket = socket;
    logger.appLogger.log('info', 'New Client Connected : ' + socket.id);

    sendLiveport(socket);

    // -------- BUTTON COMMAND --------
    socket.on('command', (msg) => {
        logger.appLogger.log('info', 'Event : command , Message : ' + msg);

        allowResponse = true;

        try {
            msg = JSON.parse(msg);
        } catch (e) {
            logger.appLogger.log('warn', 'Invalid JSON in command: ' + msg);
            return;
        }

        const commands = {
            all: '$,ALL,1,#',
            output: '$,OUTPUT,1,#',
            scanner: '$,SCANNER,1,#',
            pcf1: '$,PCF1,1,#',
            pcf2: '$,PCF2,1,#',
            input: '$,INPUT,1,#',
            rs485: '$,RS485,1,#',
            rs232: '$,RS232,1,#',
            rtc: '$,RTC,1,#',
            ethernet: '$,ETHERNET,1,#',
            mqtt: '$,MQTT,1,#',
            wifi: '$,WIFI,1,#',
            mac: '$,MAC,1,#',
            rgb: '$,RGB,1,#',
            pcf3: '$,PCF3,1,#',
        };

        if (commands[msg.button]) {
            DeviceManager.write(commands[msg.button]);
        } else {
            logger.appLogger.log('warn', 'Unknown Button Pressed: ' + msg.button);
        }
    });

    // -------- TEST EVENT --------
    socket.on('test', (msg) => {
        logger.appLogger.log('info', 'Event : test , Message : ' + msg);
        try { JSON.parse(msg); } catch (e) {
            logger.appLogger.log('warn', 'Invalid JSON in test: ' + msg);
        }
    });

    // Send current status to UI
    socket.emit("serial_status", {
        status: device_status,
        port: device_port
    });
}



// ------------------ SERIAL DATA EVENT ------------------
DeviceManager.on('devicedata', (data) => {
    logger.appLogger.log('info', `Serial Data Received: ${data}`);

    let clean = data.replace(/\$|\<|\>/g, '').trim();
    let split = clean.split(',');

    let response = {
        test: split[1] || "",
        status: split[2] || "",
        message: split[3] || ""
    };

    if (mainsocket) {
        mainsocket.emit('response', JSON.stringify(response));
    }
});



// ------------------ DEVICE CONNECT EVENT ------------------
DeviceManager.on("port-open", (port) => {
    device_status = 'connected';
    device_port = port;

    console.log(`Device Manager: ${port} connected`);

    let statusObj = {
        status: "connected",
        port
    };

    if (mainsocket) {
        mainsocket.emit("serial_status", statusObj);
    }

    logger.appLogger.log("info", `UI Notified: ${port} connected`);
});



// ------------------ DEVICE DISCONNECT EVENT ------------------
DeviceManager.on("port-close", (port) => {
    console.log("Port disconnected:", port);

    device_port = null;
    device_status = 'disconnected';

    if (mainsocket) {
        mainsocket.emit("serial_status", {
            status: "disconnected",
            port
        });
    }

    logger.appLogger.log("info", `UI Notified: ${port} disconnected`);
});


module.exports = { ProcessSocket };
