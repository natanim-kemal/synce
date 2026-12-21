import { Controller, Get, Headers, UnauthorizedException } from '@nestjs/common';
import { FoldersService } from './folders.service';

@Controller('agent')
export class AgentFoldersController {
    constructor(private readonly folders: FoldersService) { }

    @Get('folders')
    list(@Headers('authorization') authorization?: string) {
        const token = (authorization || '').replace(/^Bearer\s+/i, '');
        if (!token) {
            throw new UnauthorizedException();
        }
        return this.folders.listForDevice(token);
    }
}
