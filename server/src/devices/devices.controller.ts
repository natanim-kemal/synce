import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { DevicesService } from './devices.service';

@Controller('sync/devices')
@UseGuards(AuthGuard('jwt'))
export class DevicesController {
  constructor(private readonly devices: DevicesService) { }

  @Get()
  list(@Request() req) {
    return this.devices.list(req.user.userId);
  }

  @Get(':id')
  get(@Param('id') id: string, @Request() req) {
    return this.devices.get(req.user.userId, id);
  }

  @Post('pair')
  pair(@Body('code') code: string, @Request() req) {
    return this.devices.approve(req.user.userId, null, code);
  }

  @Post(':id/pair')
  pairById(@Param('id') id: string, @Body('code') code: string, @Request() req) {
    return this.devices.approve(req.user.userId, id, code);
  }

  @Delete(':id')
  revoke(@Param('id') id: string, @Request() req) {
    return this.devices.revoke(req.user.userId, id);
  }
}
