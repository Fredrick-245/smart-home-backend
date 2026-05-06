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
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateDeviceRecordDto = void 0;
const openapi = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const ROOMS = ['Living', 'Kitchen', 'Bedroom'];
class CreateDeviceRecordDto {
    room;
    isOn;
    intensity;
    static _OPENAPI_METADATA_FACTORY() {
        return { room: { required: true, type: () => Object, enum: [...ROOMS] }, isOn: { required: true, type: () => Boolean }, intensity: { required: true, type: () => Number, minimum: 0, maximum: 100 } };
    }
}
exports.CreateDeviceRecordDto = CreateDeviceRecordDto;
__decorate([
    (0, class_validator_1.IsIn)([...ROOMS]),
    __metadata("design:type", Object)
], CreateDeviceRecordDto.prototype, "room", void 0);
__decorate([
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateDeviceRecordDto.prototype, "isOn", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(100),
    __metadata("design:type", Number)
], CreateDeviceRecordDto.prototype, "intensity", void 0);
//# sourceMappingURL=create-device-record.dto.js.map