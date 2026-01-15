import { Body, Controller, Post, Param } from '@nestjs/common';
import { LeadService } from './lead.service';
import { InjectQueue } from '@nestjs/bull';
import type { Queue } from 'bull';
import { CreateLeadDto } from './dto/create-lead.dto';

@Controller('create-lead')
export class LeadController {
  constructor(
    private readonly leadService: LeadService,
    @InjectQueue('lead-summary') private readonly leadQueue: Queue,
  ) {}

  @Post()
  async createLead(@Body() createLeadDto: CreateLeadDto) {
    return this.leadService.create(createLeadDto);
  }

  @Post(':id/summarize')
  async summarize(@Param('id') id: string) {
    const job = await this.leadQueue.add({ leadId: id });
    return { message: 'Job encolado para generar resumen', jobId: job.id };
  }
}
