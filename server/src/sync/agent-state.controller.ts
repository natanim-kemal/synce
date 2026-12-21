import { Controller, Get, Headers, UnauthorizedException } from '@nestjs/common';
import { DevicesService } from '../devices/devices.service';
import { SyncService } from './sync.service';

@Controller('agent')
export class AgentStateController {
    constructor(
        private readonly devices: DevicesService,
        private readonly sync: SyncService,
    ) { }

    @Get('state')
    async state(@Headers('authorization') authorization?: string) {
        const token = (authorization || '').replace(/^Bearer\s+/i, '');
        if (!token) {
            throw new UnauthorizedException();
        }
        const device = await this.devices.authenticateApproved(token);
        return this.sync.getState(device.userId);
    }
}
