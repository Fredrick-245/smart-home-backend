"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var DevicesGateway_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.DevicesGateway = exports.DEVICES_WS_EVENT = void 0;
const common_1 = require("@nestjs/common");
const websockets_1 = require("@nestjs/websockets");
const devices_service_1 = require("./devices.service");
exports.DEVICES_WS_EVENT = {
    DeviceState: 'device:state',
    DevicesStateFull: 'devices:state:full',
};
let DevicesGateway = DevicesGateway_1 = class DevicesGateway {
    devices;
    logger = new common_1.Logger(DevicesGateway_1.name);
    server;
    constructor(devices) {
        this.devices = devices;
    }
    afterInit() {
        this.logger.log("Socket.IO namespace '/devices' ready");
    }
    async handleConnection(client) {
        try {
            const state = await this.devices.getCurrentDevicesState();
            client.emit(exports.DEVICES_WS_EVENT.DevicesStateFull, state);
        }
        catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            this.logger.warn(`handleConnection snapshot failed: ${msg}`);
        }
    }
    broadcastDeviceState(payload) {
        this.server.emit(exports.DEVICES_WS_EVENT.DeviceState, payload);
    }
};
exports.DevicesGateway = DevicesGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", Function)
], DevicesGateway.prototype, "server", void 0);
exports.DevicesGateway = DevicesGateway = DevicesGateway_1 = __decorate([
    (0, websockets_1.WebSocketGateway)({
        namespace: '/devices',
        cors: {
            origin: [
                'http://127.0.0.1:3002',
                'http://localhost:3002',
                /^http:\/\/192\.168\.\d+\.\d+:3000$/,
            ],
        },
    }),
    __metadata("design:paramtypes", [devices_service_1.DevicesService])
], DevicesGateway);
//# sourceMappingURL=devices.gateway.js.map