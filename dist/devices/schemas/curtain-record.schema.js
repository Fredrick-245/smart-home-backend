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
exports.CurtainRecordSchema = exports.CurtainRecord = void 0;
const mongoose_1 = require("@nestjs/mongoose");
let CurtainRecord = class CurtainRecord {
    room;
    recordedAt;
    isOn;
    intensity;
};
exports.CurtainRecord = CurtainRecord;
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], CurtainRecord.prototype, "room", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, default: () => new Date() }),
    __metadata("design:type", Date)
], CurtainRecord.prototype, "recordedAt", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Boolean)
], CurtainRecord.prototype, "isOn", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, min: 0, max: 100 }),
    __metadata("design:type", Number)
], CurtainRecord.prototype, "intensity", void 0);
exports.CurtainRecord = CurtainRecord = __decorate([
    (0, mongoose_1.Schema)({ collection: 'curtain_records', timestamps: false })
], CurtainRecord);
exports.CurtainRecordSchema = mongoose_1.SchemaFactory.createForClass(CurtainRecord);
exports.CurtainRecordSchema.index({ recordedAt: -1 });
exports.CurtainRecordSchema.index({ room: 1, recordedAt: -1 });
//# sourceMappingURL=curtain-record.schema.js.map