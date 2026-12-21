import {
  Body,
  Controller,
  Get,
  Headers,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { DevicesService } from './devices.service';
import type { EnrollInput } from './devices.service';

@Controller('agent')
export class AgentController {
  constructor(private readonly devices: DevicesService) { }

  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('enroll')
  enroll(@Body() body: EnrollInput) {
    return this.devices.enroll(body);
  }

  @Get('me')
  me(@Headers('authorization') authorization?: string) {
    const token = (authorization || '').replace(/^Bearer\s+/i, '');
    if (!token) {
      throw new UnauthorizedException();
    }
    return this.devices.me(token);
  }
}
