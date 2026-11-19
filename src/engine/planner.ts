import { EventBrief, Plan, VendorQuote } from '../../shared/schemas.js';
import { initializeBudget } from './budget.js';
import { OCCASION_PRESETS } from './presets.js';
import { calculateDueDate } from './timeline.js';

export function createDeterministicPlan(
  brief: EventBrief,
  source: 'fallback' | 'local-planner' = 'fallback'
): Plan {
  const occasion = brief.occasion || brief.type || 'wedding';
  const preset = OCCASION_PRESETS[occasion] || OCCASION_PRESETS.wedding;
  const { budget, perPlateEstimate } = initializeBudget(brief);
  const timeline = preset.tasks.map((task) => ({
    ...task,
    dueDate: calculateDueDate(brief.date, task.daysBeforeEvent, 0),
  }));

  const vendors: VendorQuote[] = [
    {
      id: 'v_ven_1',
      category: 'Venue',
      vendorName: `${brief.city} Royal Heritage Hall`,
      quoteAmount: Math.round(brief.budget * 0.2),
      status: 'booked',
      contact: 'events@royalheritagehall.com',
      notes: 'Includes lawn, banquet hall and baseline illumination',
    },
    {
      id: 'v_cat_1',
      category: 'Catering',
      vendorName: 'Annapurna Gourmet Caterers',
      quoteAmount: Math.round(brief.budget * 0.35),
      pricePerPlate: perPlateEstimate,
      guestMinimum: Math.round(brief.guests * 0.8),
      taxIncluded: true,
      advancePercent: 40,
      cancellationPolicy: 'Refundable up to 30 days prior',
      status: 'quoted',
      contact: '+91 98765 43210',
      notes: 'Menu tasting scheduled for next month',
    },
  ];

  return {
    version: 1,
    brief,
    budget,
    timeline,
    runsheet: preset.runsheet,
    vendors,
    ideas: preset.defaultIdeas,
    perPlateEstimate,
    createdAt: new Date().toISOString(),
    source,
    modelUsed: 'deterministic-engine',
  };
}
