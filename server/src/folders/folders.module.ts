import { Module } from '@nestjs/common';
import { DevicesModule } from '../devices/devices.module';
import { GatewayModule } from '../gateway/gateway.module';
import { PrismaModule } from '../prisma/prisma.module';
import { AgentFoldersController } from './agent-folders.controller';
import { FoldersController } from './folders.controller';
import { FoldersService } from './folders.service';

@Module({
    imports: [PrismaModule, DevicesModule, GatewayModule],
    controllers: [AgentFoldersController, FoldersController],
    providers: [FoldersService],
})
export class FoldersModule { }
