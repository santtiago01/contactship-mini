import { Processor, Process } from '@nestjs/bull';
import type { Job } from 'bull';
import { LeadService } from './lead.service';

@Processor('lead-summary')
export class LeadQueueProcessor {
  constructor(private readonly leadService: LeadService) {}

  @Process()
  async generateSummary(job: Job<{ leadId: string }>) {
    const { leadId } = job.data;
    
    const summary = `Resumen generado para el lead ${leadId}`;
    const nextAction = `Siguiente acción sugerida para ${leadId}`;
    return this.leadService.updateSummary(leadId, summary, nextAction);
  }
}
