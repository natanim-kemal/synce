import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { AgentGatewayService } from './agent-gateway.service';

@Module({
    imports: [PrismaModule],
    providers: [AgentGatewayService],
    exports: [AgentGatewayService],
})
export class GatewayModule { }
