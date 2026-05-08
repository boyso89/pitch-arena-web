import type { Product } from '@/types';

export const PRESET_PRODUCTS: Product[] = [
  {
    id: 'crm-pro',
    name: 'CRM Pro',
    description: 'an AI-powered CRM that automates follow-ups and predicts deal close rates',
    category: 'SaaS / Sales Tools',
  },
  {
    id: 'hr-hub',
    name: 'HR Hub',
    description: 'an all-in-one HR platform for onboarding, payroll, and performance management',
    category: 'HR Tech',
  },
  {
    id: 'spend-iq',
    name: 'SpendIQ',
    description: 'a spend analytics tool that identifies cost savings across company vendors',
    category: 'Finance / Procurement',
  },
  {
    id: 'devpipe',
    name: 'DevPipe',
    description: 'a CI/CD pipeline platform that cuts deploy times by 60%',
    category: 'Developer Tools',
  },
];
