import { Processor, Process } from '@nestjs/bull';
import type { Job } from 'bull';
import { LeadService } from '../lead/lead.service';
import { AiService } from '../ia/ia.service';
import { Logger } from '@nestjs/common';

@Processor('lead-summary')
export class LeadSummaryProcessor {
  private readonly logger = new Logger(LeadSummaryProcessor.name);

  constructor(
    private readonly leadService: LeadService,
    private readonly aiService: AiService,
  ) {}

  @Process()
  async handleSummary(job: Job<{ leadId: string }>) {
    const { leadId } = job.data;

    this.logger.log(`Procesando resumen IA para lead ${leadId}`);

    const lead = await this.leadService.findOne(leadId);
    if (!lead) {
      this.logger.warn(`Lead ${leadId} no encontrado`);
      return;
    }

    const { summary, next_action } =
      await this.aiService.generateSummary({
        firstName: lead.firstName,
        lastName: lead.lastName,
        email: lead.email,
        phone: lead.phone,
      });

    await this.leadService.updateSummary(
      leadId,
      summary,
      next_action,
    );

    this.logger.log(`Resumen IA generado para lead ${leadId}`);
  }
}
