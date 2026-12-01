import { AI_AND_DATA_DOMAINS } from './catalog/aiAndDataTasks';
import { SECURITY_DESIGN_MOBILE_DOMAINS } from './catalog/securityDesignMobileTasks';
import { SOFTWARE_AND_CLOUD_DOMAINS } from './catalog/softwareAndCloudTasks';
import type { CatalogTaskDefinition, DomainCatalogEntry } from './catalog/types';

export type { CatalogTaskDefinition, CatalogTaskGuide, DomainCatalogEntry } from './catalog/types';

export const DOMAIN_TASKS_CATALOG: DomainCatalogEntry[] = [
  ...AI_AND_DATA_DOMAINS,
  ...SOFTWARE_AND_CLOUD_DOMAINS,
  ...SECURITY_DESIGN_MOBILE_DOMAINS,
].sort((a, b) => a.display_order - b.display_order);

const catalogBySlug = new Map(DOMAIN_TASKS_CATALOG.map((entry) => [entry.slug, entry]));

export function getCatalogDomainBySlug(slug: string): DomainCatalogEntry | null {
  return catalogBySlug.get(slug) ?? null;
}

export function getCatalogTasksForSlug(slug: string): CatalogTaskDefinition[] {
  return catalogBySlug.get(slug)?.tasks ?? [];
}

