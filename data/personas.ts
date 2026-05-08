import type { BuyerPersona } from '@/types';

export const PERSONAS: BuyerPersona[] = [
  {
    id: 'karen-m',
    name: 'Karen M.',
    title: 'CFO',
    company: 'Meridian Group',
    personalityTrait: 'Every dollar needs to justify itself. Highly analytical, cuts through fluff instantly.',
    difficulty: 'hard',
    avatar: 'KM',
  },
  {
    id: 'marcus-t',
    name: 'Marcus T.',
    title: 'Startup Founder',
    company: 'Launchpad Ventures',
    personalityTrait: "Values speed and simplicity, distracted easily. I like the idea but I'm slammed.",
    difficulty: 'medium',
    avatar: 'MT',
  },
  {
    id: 'linda-r',
    name: 'Linda R.',
    title: 'HR Manager',
    company: 'PeopleFirst Corp',
    personalityTrait: 'Tell me how this helps my team. Empathetic, people-focused, open to new ideas.',
    difficulty: 'easy',
    avatar: 'LR',
  },
  {
    id: 'derek-c',
    name: 'Derek C.',
    title: 'Procurement Lead',
    company: 'Synergy Logistics',
    personalityTrait: "What's your best price? Always negotiating, focused on contracts and value.",
    difficulty: 'medium',
    avatar: 'DC',
  },
  {
    id: 'sam-v',
    name: 'Sam V.',
    title: 'CTO',
    company: 'TechCore Systems',
    personalityTrait: 'Walk me through the technical side. Deep technical scrutiny, questions integrations and security.',
    difficulty: 'hard',
    avatar: 'SV',
  },
];
