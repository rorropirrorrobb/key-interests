export type BusinessIdea = {
  id?: string;
  name: string;
  tagline: string;
  concept: string;
  why_it_fits: string;
  customer: string;
  monetization: string[];
  startup_cost: string;
  difficulty: 'Baja' | 'Media' | 'Alta';
  first_customer: string;
  seven_day_plan: string[];
  risks: string[];
  score: number;
  score_reason: string;
};
