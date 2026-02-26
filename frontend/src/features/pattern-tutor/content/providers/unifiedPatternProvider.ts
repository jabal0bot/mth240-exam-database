import type {
  Pattern,
  PatternVariantDrill,
  PatternWorkbenchContent,
} from '../../../../types/pattern';
import type { PatternTutorContent } from '../../types';
import legacyPatternsJson from '../../../../data/patterns.json';
import dbPrimaryJson from '../db/patterns.primary.json';
import dbBatch2Json from '../db/patterns.batch2.json';
import { getDuahTutorDataset } from './duahProvider';
import { canonicalizeTechniqueTags } from '../../../../lib/techniqueAliases';

export type PatternSourceMeta = {
  from_db_patterns: boolean;
  from_db_batch2: boolean;
  from_frontend_legacy: boolean;
  duah_mapped: boolean;
  conflicts: string[];
};

export type UnifiedPattern = Pattern & {
  source_meta: PatternSourceMeta;
  tutor?: PatternTutorContent;
};

type BuildInput = {
  dbPrimary: Pattern[];
  dbBatch2: Pattern[];
  batch2Twins?: PatternVariantDrill[];
  legacy: Pattern[];
  duahById: Record<string, PatternTutorContent>;
};

type PrimaryDbShape = {
  patterns?: Pattern[];
};

type Batch2DbShape = {
  new_patterns_detected?: Pattern[];
  duplicates_and_twins?: PatternVariantDrill[];
};

const TWIN_TO_PATTERN_MAP: Record<string, string> = {
  twin_hidden_linear_de_trig: 'pattern_de_hidden_linear',
  dup_pfd_form_massive: 'pattern_pfd_form_only',
};

function uniqueStrings(items: Array<string | undefined> | undefined): string[] {
  const set = new Set<string>();
  for (const item of items ?? []) {
    if (typeof item === 'string' && item.trim().length > 0) {
      set.add(item);
    }
  }
  return [...set];
}

function mergeVariantDrills(
  existing: PatternVariantDrill[] | undefined,
  incoming: PatternVariantDrill[] | undefined
): PatternVariantDrill[] {
  const merged = new Map<string, PatternVariantDrill>();
  for (const drill of existing ?? []) {
    const key = drill.id ?? JSON.stringify(drill);
    merged.set(key, drill);
  }
  for (const drill of incoming ?? []) {
    const key = drill.id ?? JSON.stringify(drill);
    merged.set(key, drill);
  }
  return [...merged.values()];
}

function mergeSourceMeta(existing: PatternSourceMeta | undefined, source: 'dbPrimary' | 'dbBatch2' | 'legacy'): PatternSourceMeta {
  return {
    from_db_patterns: Boolean(existing?.from_db_patterns) || source === 'dbPrimary',
    from_db_batch2: Boolean(existing?.from_db_batch2) || source === 'dbBatch2',
    from_frontend_legacy: Boolean(existing?.from_frontend_legacy) || source === 'legacy',
    duah_mapped: Boolean(existing?.duah_mapped),
    conflicts: [...(existing?.conflicts ?? [])],
  };
}

function overwriteDbAuthoritative(existing: UnifiedPattern, incoming: Pattern, sourceTag: 'dbPrimary' | 'dbBatch2') {
  const conflictFields: Array<keyof Pattern> = [
    'name',
    'description',
    'canonical_form_latex',
    'identification_signal',
    'frequency',
  ];

  for (const field of conflictFields) {
    if (existing[field] !== incoming[field]) {
      existing.source_meta.conflicts.push(`${sourceTag}:${String(field)}`);
    }
  }

  existing.name = incoming.name;
  existing.description = incoming.description;
  existing.canonical_form_latex = incoming.canonical_form_latex;
  existing.identification_signal = incoming.identification_signal;
  existing.frequency = incoming.frequency;
  existing.strategy = incoming.strategy;
  existing.exam_references = uniqueStrings([...(existing.exam_references ?? []), ...(incoming.exam_references ?? [])]);
  existing.related_techniques = uniqueStrings([...(existing.related_techniques ?? []), ...(incoming.related_techniques ?? [])]);
  if (incoming.workbench) {
    existing.workbench = incoming.workbench as PatternWorkbenchContent;
  }
  existing.variant_drills = mergeVariantDrills(existing.variant_drills, incoming.variant_drills);
}

function asPattern(input: Pattern): Pattern {
  return {
    ...input,
    exam_references: uniqueStrings(input.exam_references),
    related_techniques: uniqueStrings(canonicalizeTechniqueTags(input.related_techniques)),
    workbench: input.workbench,
    variant_drills: input.variant_drills ?? [],
  };
}

function mapTwinVariantDrills(input: PatternVariantDrill[] | undefined): {
  mappedByPattern: Record<string, PatternVariantDrill[]>;
  unmappedTwinIds: string[];
} {
  const mappedByPattern: Record<string, PatternVariantDrill[]> = {};
  const unmappedTwinIds: string[] = [];

  for (const drill of input ?? []) {
    const drillId = drill.id ?? '';
    const targetPattern = TWIN_TO_PATTERN_MAP[drillId];
    if (!targetPattern) {
      if (drillId) unmappedTwinIds.push(drillId);
      continue;
    }

    const existing = mappedByPattern[targetPattern] ?? [];
    existing.push(drill);
    mappedByPattern[targetPattern] = existing;
  }

  return {
    mappedByPattern,
    unmappedTwinIds: unmappedTwinIds.sort(),
  };
}

export function buildUnifiedPatternCatalog(input: BuildInput): UnifiedPattern[] {
  const merged = new Map<string, UnifiedPattern>();
  const twinMapping = mapTwinVariantDrills(input.batch2Twins);

  const upsert = (pattern: Pattern, source: 'dbPrimary' | 'dbBatch2' | 'legacy') => {
    const normalized = asPattern(pattern);
    const existing = merged.get(normalized.id);

    if (!existing) {
      merged.set(normalized.id, {
        ...normalized,
        source_meta: mergeSourceMeta(undefined, source),
      });
      return;
    }

    existing.source_meta = mergeSourceMeta(existing.source_meta, source);

    if (source === 'legacy') {
      existing.related_techniques = uniqueStrings([...(existing.related_techniques ?? []), ...(normalized.related_techniques ?? [])]);
      existing.exam_references = uniqueStrings([...(existing.exam_references ?? []), ...(normalized.exam_references ?? [])]);
      return;
    }

    overwriteDbAuthoritative(existing, normalized, source);
  };

  for (const pattern of input.legacy) {
    upsert(pattern, 'legacy');
  }

  for (const pattern of input.dbPrimary) {
    upsert(pattern, 'dbPrimary');
  }

  for (const pattern of input.dbBatch2) {
    upsert(pattern, 'dbBatch2');
  }

  for (const [patternId, drills] of Object.entries(twinMapping.mappedByPattern)) {
    const existing = merged.get(patternId);
    if (!existing) continue;
    existing.variant_drills = mergeVariantDrills(existing.variant_drills, drills);
    merged.set(patternId, existing);
  }

  for (const [id, pattern] of merged.entries()) {
    const tutor = input.duahById[id];
    if (tutor) {
      pattern.tutor = tutor;
      pattern.source_meta.duah_mapped = true;
    }
    if (twinMapping.unmappedTwinIds.length > 0) {
      pattern.source_meta.conflicts.push(...twinMapping.unmappedTwinIds.map((entry) => `unmapped_twin:${entry}`));
    }
    merged.set(id, pattern);
  }

  return [...merged.values()];
}

export function getUnifiedPatternCatalog(courseId = 'calc2'): UnifiedPattern[] {
  const duahById: Record<string, PatternTutorContent> = {};
  for (const pattern of getDuahTutorDataset(courseId).patterns) {
    duahById[pattern.pattern_id] = pattern;
  }

  const primaryDb = dbPrimaryJson as PrimaryDbShape;
  const batch2Db = dbBatch2Json as Batch2DbShape;

  return buildUnifiedPatternCatalog({
    dbPrimary: (primaryDb.patterns ?? []) as Pattern[],
    dbBatch2: (batch2Db.new_patterns_detected ?? []) as Pattern[],
    batch2Twins: (batch2Db.duplicates_and_twins ?? []) as PatternVariantDrill[],
    legacy: (legacyPatternsJson.patterns ?? []) as Pattern[],
    duahById,
  });
}

export function getUnifiedPatternById(patternId: string, courseId = 'calc2'): UnifiedPattern | undefined {
  return getUnifiedPatternCatalog(courseId).find((pattern) => pattern.id === patternId);
}

export function getPatternFusionDiagnostics(courseId = 'calc2') {
  const catalog = getUnifiedPatternCatalog(courseId);

  const unmappedPatternIds = catalog
    .filter((pattern) => !pattern.source_meta.duah_mapped)
    .map((pattern) => pattern.id)
    .sort();

  const conflictedPatternIds = catalog
    .filter((pattern) => pattern.source_meta.conflicts.length > 0)
    .map((pattern) => pattern.id)
    .sort();

  const allUnmappedTwins = new Set<string>();
  for (const pattern of catalog) {
    for (const conflict of pattern.source_meta.conflicts) {
      if (conflict.startsWith('unmapped_twin:')) {
        allUnmappedTwins.add(conflict.replace('unmapped_twin:', ''));
      }
    }
  }

  return {
    totalPatterns: catalog.length,
    mappedPatternCount: catalog.length - unmappedPatternIds.length,
    unmappedPatternIds,
    conflictedPatternIds,
    unmappedTwinIds: [...allUnmappedTwins].sort(),
  };
}
