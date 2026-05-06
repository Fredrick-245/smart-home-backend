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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiController = void 0;
const openapi = require("@nestjs/swagger");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const ai_service_1 = require("./ai.service");
const ai_scene_request_dto_1 = require("./dto/ai-scene-request.dto");
const ai_scene_response_dto_1 = require("./dto/ai-scene-response.dto");
let AiController = class AiController {
    ai;
    constructor(ai) {
        this.ai = ai;
    }
    generateScene(body) {
        return this.ai.generateScene(body);
    }
};
exports.AiController = AiController;
__decorate([
    (0, common_1.Post)('scene'),
    (0, swagger_1.ApiOperation)({
        summary: 'Generate an AI-tuned scene for the home',
        description: "Uses OpenAI to decide the on/off state and intensity for every light, fan, and curtain in every room based on the time of day at the user's location and their recent device-usage history.",
    }),
    (0, swagger_1.ApiBody)({ type: ai_scene_request_dto_1.AiSceneRequestDto }),
    (0, swagger_1.ApiOkResponse)({ type: ai_scene_response_dto_1.AiSceneResponseDto }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ai_scene_request_dto_1.AiSceneRequestDto]),
    __metadata("design:returntype", Promise)
], AiController.prototype, "generateScene", null);
exports.AiController = AiController = __decorate([
    (0, swagger_1.ApiTags)('AI'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Controller)('ai'),
    __metadata("design:paramtypes", [ai_service_1.AiService])
], AiController);
//# sourceMappingURL=ai.controller.js.map