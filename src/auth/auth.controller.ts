import { Body, Controller, Post } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('login')
  @ApiOperation({ summary: 'Login and receive a JWT' })
  @ApiOkResponse({
    schema: {
      type: 'object',
      properties: { access_token: { type: 'string' } },
    },
  })
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }
}
