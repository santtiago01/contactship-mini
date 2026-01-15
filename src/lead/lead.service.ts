import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Lead } from './entity/lead.entity';
import { CacheService } from 'src/common/cache/cache.service';
import { CreateLeadDto } from './dto/create-lead.dto';

@Injectable()
export class LeadService {
  private readonly logger = new Logger(LeadService.name);
  constructor(
    @InjectRepository(Lead)
    private readonly leadRepo: Repository<Lead>,
    private readonly cacheService: CacheService,
  ) {}

  create(dto: CreateLeadDto) {
    const lead = this.leadRepo.create(dto);
    return this.leadRepo.save(lead);
  }

  findAll() {
    return this.leadRepo.find();
  }

  async findOne(id: string) {
    const cacheKey = `lead:${id}`;
    const cached = await this.cacheService.get(cacheKey);
    if (cached) return cached;

    const lead = await this.leadRepo.findOneBy({ id });
    if (lead) await this.cacheService.set(cacheKey, lead, 3600);
    return lead;
  }

  async updateSummary(id: string, summary: string, nextAction: string) {
    await this.leadRepo.update(id, { summary, nextAction });
    const updated = await this.leadRepo.findOneBy({ id });
    
    await this.cacheService.set(`lead:${id}`, updated, 3600);
    return updated;
  }

  @Cron(CronExpression.EVERY_HOUR)
  async syncExternalLeads() {
    try {
      const { data } = await axios.get('https://randomuser.me/api/?results=10');
      for (const user of data.results) {
        const email = user.email;
        const exists = await this.leadRepo.findOneBy({ email });
        if (exists) continue; // deduplicación
        const lead = this.leadRepo.create({
          firstName: user.name.first,
          lastName: user.name.last,
          email,
          phone: user.phone,
        });
        await this.leadRepo.save(lead);
      }
      this.logger.log('Sincronización completada');
    } catch (err) {
      this.logger.error('Error sincronizando leads', err);
    }
  }
}
