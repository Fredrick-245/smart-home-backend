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
exports.LightRecordSchema = exports.LightRecord = void 0;
const mongoose_1 = require("@nestjs/mongoose");
let LightRecord = class LightRecord {
    room;
    recordedAt;
    isOn;
    intensity;
};
exports.LightRecord = LightRecord;
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], LightRecord.prototype, "room", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, default: () => new Date() }),
    __metadata("design:type", Date)
], LightRecord.prototype, "recordedAt", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Boolean)
], LightRecord.prototype, "isOn", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, min: 0, max: 100 }),
    __metadata("design:type", Number)
], LightRecord.prototype, "intensity", void 0);
exports.LightRecord = LightRecord = __decorate([
    (0, mongoose_1.Schema)({ collection: 'light_records', timestamps: false })
], LightRecord);
exports.LightRecordSchema = mongoose_1.SchemaFactory.createForClass(LightRecord);
exports.LightRecordSchema.index({ recordedAt: -1 });
exports.LightRecordSchema.index({ room: 1, recordedAt: -1 });
//# sourceMappingURL=light-record.schema.js.map