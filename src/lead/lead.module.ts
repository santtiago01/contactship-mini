import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { LeadQueueProcessor } from './lead.queue';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RedisModule } from 'src/common/redis/redis.module';
import { LeadService } from './lead.service';
import { Lead } from './entity/lead.entity';
import { LeadController } from './lead.controller';
import { CacheService } from 'src/common/cache/cache.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Lead]),
    RedisModule,
    BullModule.registerQueue({
      name: 'lead-summary'
    }),
  ],
  providers: [LeadService, CacheService, LeadQueueProcessor],
  controllers: [LeadController],
})
export class LeadModule {}
