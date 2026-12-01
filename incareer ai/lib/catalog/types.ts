import type { EvaluationCriterion, TaskGuide } from '@/lib/supabase/types';

export interface CatalogTaskGuide extends TaskGuide {
  expected_output?: string;
}

export interface CatalogTaskDefinition {
  task_number: number;
  title: string;
  slug: string;
  short_description: string;
  description: string;
  learning_objective: string;
  prerequisites: string;
  guide: CatalogTaskGuide;
  tools: string[];
  deliverables: string[];
  evaluation_criteria: EvaluationCriterion[];
  allowed_submission_types: string[];
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimated_hours: number;
  due_days: number;
}

export interface DomainCatalogEntry {
  slug: string;
  name: string;
  short_description: string;
  description: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  duration_weeks: number;
  icon: string;
  color: string;
  display_order: number;
  skills: string[];
  tasks: CatalogTaskDefinition[];
}

