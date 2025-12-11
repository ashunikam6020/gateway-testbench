import { SerialPort } from 'serialport';
import { ReadlineParser } from '@serialport/parser-readline';
import logger from '../utils/logger.js';
import EventEmitter from 'events';

class SerialManager extends EventEmitter {
    constructor(device, port_name, ReConnectTimeOut, delimiter, barcodeLength) {
        super();
        this.port = null;
        this.device = device;
        this.port_name = port_name;
        this.comPort = null;
        this.baudRate = null;
        this.ReConnectTimeOut = ReConnectTimeOut;
        this.delimiter = delimiter;
        this.barcodeLength = barcodeLength || null;
    }

    async initialize(comPort, baudRate) {
        try {
            this.comPort = comPort;
            this.baudRate = baudRate;

            this.port = new SerialPort({
                path: this.comPort,
                baudRate: this.baudRate,
                autoOpen: false
            });

            const parser = this.port.pipe(new ReadlineParser({ delimiter: this.delimiter }));

            // ---- PORT OPEN ----
            this.port.on('open', () => {
                logger.appLogger.log('info', `${this.port_name}:${this.comPort}: Port Opened`);
                this.emit('port-open', this.comPort);     
            });

            // ---- PORT DISCONNECT ----
            this.port.on('disconnect', () => {
                logger.appLogger.log('info', `${this.port_name}:${this.comPort}: Port Disconnected`);
            });

            // ---- PORT CLOSE ----
            this.port.on('close', () => {
                logger.appLogger.log('info', `${this.port_name}:${this.comPort}: Port Closed`);
                this.emit('port-close', this.comPort);

                setTimeout(() => this.openPort(), this.ReConnectTimeOut);
            });

            // ---- PORT ERROR ----
            this.port.on('error', (err) => {
                logger.appLogger.log('error', `${this.port_name} Port Error: ${err.message}`);
            });

            // ---- DATA ----
            parser.on('data', (data) => {
                logger.appLogger.log('info', `${this.port_name} Port Data: ${data}`);
                this.emit('devicedata', data.trim());
            });

            // Try to open port
            this.openPort();

        } catch (error) {
            logger.appLogger.log('error', `Error reading settings: ${error}`);
        }
    }

    openPort() {
        this.port.open((err) => {
            if (!err) {
                // DO NOT LOG HERE
                // "open" event already logs and emits
                return;
            }

            logger.appLogger.log(
                'error',
                `${this.port_name}:${this.comPort}: Port Opening Error: ${err.message}`
            );

            try { this.port.close(); } catch {}

            setTimeout(() => this.openPort(), this.ReConnectTimeOut);
        });
    }

    write(data) {
        if (!this.port || !this.port.isOpen) {
            logger.appLogger.log('error', `${this.port_name}: Port is not open.`);
            return;
        }

        this.port.write(data, (err) => {
            if (err) {
                logger.appLogger.log('error', `${this.port_name} Port Write Error: ${err.message}`);
            } else {
                logger.appLogger.log('info', `${this.port_name} Port Write Success: ${data}`);
            }
        });
    }
}

// Initialize
const DeviceManager = new SerialManager(3, 'scanner', 2000, '#', 7);
DeviceManager.initialize('COM8', 115200,);


export { DeviceManager };
