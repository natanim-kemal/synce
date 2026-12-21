import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { GatewayModule } from '../gateway/gateway.module';
import { AgentController } from './agent.controller';
import { DevicesController } from './devices.controller';
import { DevicesService } from './devices.service';

@Module({
  imports: [PrismaModule, GatewayModule],
  controllers: [AgentController, DevicesController],
  providers: [DevicesService],
  exports: [DevicesService],
})
export class DevicesModule { }
