import { Module } from '@nestjs/common';
import { SyncService } from './sync.service';
import { SyncController } from './sync.controller';
import { AgentStateController } from './agent-state.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { DevicesModule } from '../devices/devices.module';
import { GatewayModule } from '../gateway/gateway.module';

@Module({
  imports: [PrismaModule, DevicesModule, GatewayModule],
  controllers: [AgentStateController, SyncController],
  providers: [SyncService],
})
export class SyncModule { }
