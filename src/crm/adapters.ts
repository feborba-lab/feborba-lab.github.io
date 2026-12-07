/**
 * The same plan, written for four CRMs. Each adapter returns the HTTP calls a
 * production integration would send. Hosts and tokens are placeholders.
 *
 * Sources for the shapes: the Ploomes MCP connector's own tool contracts and
 * public API; HubSpot CRM pipelines (date-versioned) and properties v3;
 * Salesforce Tooling/Metadata API; RD Station CRM API v1.
 */
import { machineName, type FieldType, type PlanStep } from './canonical.ts';

export interface HttpCall {
  method: 'GET' | 'POST' | 'PATCH' | 'PUT';
  url: string;
  body?: unknown;
  note?: string;
}

/** A step the vendor's public API cannot express. Shown, never hidden. */
export interface ApiGap {
  gap: string;
}

export type ApiCall = HttpCall | ApiGap;

export const isGap = (c: ApiCall): c is ApiGap => 'gap' in c;

export type Vendor = 'ploomes' | 'hubspot' | 'salesforce' | 'rdstation';

export interface Adapter {
  vendor: Vendor;
  label: string;
  translate(step: PlanStep): ApiCall[];
}

/* ---------------- Ploomes ---------------- */

const PLOOMES = 'https://api2.ploomes.com';
const ploomesType: Record<FieldType, number> = {
  text: 1, 'long-text': 2, integer: 4, currency: 5, options: 7, date: 8, checkbox: 10, percentage: 13,
};
const ploomesEntity = { deal: 2, contact: 1 } as const;

export const ploomes: Adapter = {
  vendor: 'ploomes',
  label: 'Ploomes',
  translate(step) {
    switch (step.op) {
      case 'create-pipeline':
        return [{
          method: 'POST', url: `${PLOOMES}/Deals@Pipelines`,
          body: {
            Name: step.pipeline.name,
            Stages: step.pipeline.stages.map((s, i) => ({
              Name: s.name, Ordination: i + 1, MaxDays: s.maxDays,
              WinStage: s.outcome === 'won', LoseStage: s.outcome === 'lost',
            })),
          },
        }];
      case 'create-field': {
        const f = step.field;
        const calls: HttpCall[] = [];
        if (f.type === 'options') {
          calls.push({ method: 'POST', url: `${PLOOMES}/FieldsOptionsTables`, body: { Name: f.name }, note: 'options table first; its Id goes in OptionsTableId' });
          for (const o of f.options ?? []) calls.push({ method: 'POST', url: `${PLOOMES}/FieldsOptionsTablesOptions`, body: { TableId: '{{table.Id}}', Name: o } });
        }
        calls.push({
          method: 'POST', url: `${PLOOMES}/Fields`,
          body: {
            Name: f.name, EntityId: ploomesEntity[f.entity], TypeId: ploomesType[f.type],
            ...(f.type === 'options' ? { OptionsTableId: '{{table.Id}}' } : {}),
            Required: f.required ?? false,
          },
          note: 'the response Key is the FieldKey used in OtherProperties',
        });
        return calls;
      }
      case 'create-automation': {
        const a = step.automation;
        return [{
          method: 'POST', url: `${PLOOMES}/Automations`,
          body: {
            Name: a.name, EntityId: 2,
            TriggerId: a.trigger.kind === 'deal-won' ? 8 : 1,
            ...(a.trigger.kind === 'entered-stage' ? { TriggerDealStageId: `{{stage "${a.trigger.stage}".Id}}` } : {}),
            Actions: [{ ActionId: 5, TaskDaysFromNow: a.action.inDays, RequestBody: JSON.stringify({ Title: a.action.title, NoTime: true, Tags: [], Contacts: [] }) }],
          },
        }];
      }
    }
  },
};

/* ---------------- HubSpot ---------------- */

const HUBSPOT = 'https://api.hubapi.com';
const hubspotType: Record<FieldType, { type: string; fieldType: string }> = {
  text: { type: 'string', fieldType: 'text' },
  'long-text': { type: 'string', fieldType: 'textarea' },
  integer: { type: 'number', fieldType: 'number' },
  currency: { type: 'number', fieldType: 'number' },
  percentage: { type: 'number', fieldType: 'number' },
  date: { type: 'date', fieldType: 'date' },
  options: { type: 'enumeration', fieldType: 'select' },
  checkbox: { type: 'bool', fieldType: 'booleancheckbox' },
};

export const hubspot: Adapter = {
  vendor: 'hubspot',
  label: 'HubSpot',
  translate(step) {
    switch (step.op) {
      case 'create-pipeline': {
        const open = step.pipeline.stages.filter((s) => !s.outcome).length;
        let openIndex = 0;
        return [{
          method: 'POST', url: `${HUBSPOT}/crm/pipelines/2026-09/0-3`,
          note: '0-3 is the deal object; every deal stage needs a win probability',
          body: {
            label: step.pipeline.name, displayOrder: 0,
            stages: step.pipeline.stages.map((s, i) => ({
              label: s.name, displayOrder: i,
              metadata: { probability: s.outcome === 'won' ? '1.0' : s.outcome === 'lost' ? '0.0' : ((++openIndex) / (open + 1)).toFixed(1) },
            })),
          },
        }];
      }
      case 'create-field': {
        const f = step.field;
        return [{
          method: 'POST', url: `${HUBSPOT}/crm/v3/properties/${f.entity === 'deal' ? 'deals' : 'contacts'}`,
          body: {
            name: machineName(f.name), label: f.name, groupName: f.entity === 'deal' ? 'dealinformation' : 'contactinformation',
            ...hubspotType[f.type],
            ...(f.type === 'options' ? { options: (f.options ?? []).map((o, i) => ({ label: o, value: machineName(o), displayOrder: i })) } : {}),
          },
        }];
      }
      case 'create-automation':
        return [{
          method: 'POST', url: `${HUBSPOT}/automation/v4/flows`,
          note: 'deal-based workflow; the stage trigger is an enrollment filter on dealstage',
          body: {
            type: 'PLATFORM_FLOW', objectTypeId: '0-3', name: step.automation.name, isEnabled: false,
            actions: [{ type: 'SINGLE_CONNECTION', actionTypeId: '0-3', fields: { subject: step.automation.action.title, due_in_days: step.automation.action.inDays } }],
          },
        }];
    }
  },
};

/* ---------------- Salesforce ---------------- */

const SF = 'https://yourInstance.my.salesforce.com/services/data/v62.0';
const sfType: Record<FieldType, Record<string, unknown>> = {
  text: { type: 'Text', length: 255 },
  'long-text': { type: 'LongTextArea', length: 32768, visibleLines: 4 },
  integer: { type: 'Number', precision: 18, scale: 0 },
  currency: { type: 'Currency', precision: 16, scale: 2 },
  percentage: { type: 'Percent', precision: 5, scale: 2 },
  date: { type: 'Date' },
  options: { type: 'Picklist' },
  checkbox: { type: 'Checkbox', defaultValue: 'false' },
};

export const salesforce: Adapter = {
  vendor: 'salesforce',
  label: 'Salesforce',
  translate(step) {
    switch (step.op) {
      case 'create-pipeline':
        return [
          {
            method: 'POST', url: `${SF}/metadata/deployRequest`,
            note: 'stages are values of the OpportunityStage standard value set, deployed through the Metadata API',
            body: {
              StandardValueSet: {
                fullName: 'OpportunityStage',
                standardValue: step.pipeline.stages.map((s) => ({ fullName: s.name, label: s.name, closed: !!s.outcome, won: s.outcome === 'won' })),
              },
            },
          },
          {
            method: 'POST', url: `${SF}/tooling/sobjects/BusinessProcess`,
            note: 'a sales process groups the stages this pipeline uses',
            body: { FullName: `Opportunity.${machineName(step.pipeline.name)}`, Metadata: { isActive: true, values: step.pipeline.stages.map((s) => ({ fullName: s.name })) } },
          },
        ];
      case 'create-field': {
        const f = step.field;
        const object = f.entity === 'deal' ? 'Opportunity' : 'Account';
        return [{
          method: 'POST', url: `${SF}/tooling/sobjects/CustomField`,
          body: {
            FullName: `${object}.${machineName(f.name)}__c`,
            Metadata: {
              label: f.name, required: f.required ?? false, ...sfType[f.type],
              ...(f.type === 'options' ? { valueSet: { valueSetDefinition: { value: (f.options ?? []).map((o) => ({ fullName: o, label: o })) } } } : {}),
            },
          },
        }];
      }
      case 'create-automation':
        return [{
          method: 'POST', url: `${SF}/tooling/sobjects/Flow`,
          note: 'record-triggered flow on Opportunity',
          body: { FullName: machineName(step.automation.name), Metadata: { processType: 'AutoLaunchedFlow', label: step.automation.name, start: { object: 'Opportunity', triggerType: 'RecordAfterSave' } } },
        }];
    }
  },
};

/* ---------------- RD Station CRM ---------------- */

const RD = 'https://crm.rdstation.com/api/v1';
const rdType: Record<FieldType, string> = {
  text: 'text', 'long-text': 'text_area', integer: 'number', currency: 'number', percentage: 'number',
  date: 'date', options: 'option', checkbox: 'option',
};

export const rdstation: Adapter = {
  vendor: 'rdstation',
  label: 'RD Station CRM',
  translate(step) {
    switch (step.op) {
      case 'create-pipeline':
        return [
          { method: 'POST', url: `${RD}/deal_pipelines?token={{token}}`, body: { name: step.pipeline.name } },
          ...step.pipeline.stages
            .filter((s) => !s.outcome)
            .map((s, i): HttpCall => ({ method: 'POST', url: `${RD}/deal_stages?token={{token}}`, body: { deal_stage: { name: s.name, nickname: s.name.slice(0, 3).toUpperCase(), deal_pipeline_id: '{{pipeline.id}}', order: i + 1 } } })),
        ];
      case 'create-field': {
        const f = step.field;
        return [{
          method: 'POST', url: `${RD}/custom_fields?token={{token}}`,
          ...(f.type === 'checkbox' ? { note: 'no boolean type: modelled as a two-option field' } : {}),
          body: {
            custom_field: {
              label: f.name, for: f.entity === 'deal' ? 'deal' : 'organization', type: rdType[f.type], required: f.required ?? false,
              ...(f.type === 'options' || f.type === 'checkbox' ? { opts: f.type === 'checkbox' ? ['Sim', 'Não'] : f.options ?? [] } : {}),
            },
          },
        }];
      }
      case 'create-automation':
        return [{ gap: 'RD Station CRM has no public API for automations: this one is configured in the app, and the plan says so.' }];
    }
  },
};

export const adapters: Record<Vendor, Adapter> = { ploomes, hubspot, salesforce, rdstation };
