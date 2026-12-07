/**
 * A CRM described once, independent of vendor. The agent plans against this
 * model; adapters translate it into each platform's API.
 */

export type FieldType = 'text' | 'long-text' | 'integer' | 'currency' | 'date' | 'options' | 'checkbox' | 'percentage';

export interface Stage {
  name: string;
  /** Days a deal may stay before it is flagged; null means no limit. */
  maxDays: number | null;
  outcome?: 'won' | 'lost';
}

export interface PipelineSpec {
  name: string;
  stages: Stage[];
}

export interface FieldSpec {
  entity: 'deal' | 'contact';
  name: string;
  type: FieldType;
  options?: string[];
  required?: boolean;
}

export interface AutomationSpec {
  name: string;
  trigger: { kind: 'entered-stage'; stage: string } | { kind: 'deal-won' };
  action: { kind: 'create-task'; title: string; inDays: number };
}

export type PlanStep =
  | { op: 'create-pipeline'; pipeline: PipelineSpec }
  | { op: 'create-field'; field: FieldSpec }
  | { op: 'create-automation'; automation: AutomationSpec };

export type Plan = PlanStep[];

/** Stable machine name for vendors that need one: "Ticket médio" → "ticket_medio". */
export function machineName(label: string): string {
  return label
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}
