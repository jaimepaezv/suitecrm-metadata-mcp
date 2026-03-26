import { 
  RawModuleMetadata, 
  RawFieldMetadata, 
  NormalizedModuleMetadata, 
  NormalizedFieldMetadata 
} from './types.js';

export function normalizeModule(raw: RawModuleMetadata): NormalizedModuleMetadata {
  return {
    moduleName: raw.module_name,
    title: raw.name || raw.module_name,
    label: raw.label || raw.name,
    singularLabel: raw.singular_label || raw.label,
    isAvailable: raw.viewable,
    raw: raw
  };
}

export function normalizeField(moduleName: string, raw: RawFieldMetadata): NormalizedFieldMetadata {
  let resolvedOptions: Array<{ value: string; label?: string }> | undefined;
  let unresolvedDropdownKey: string | undefined;
  
  if (raw.options) {
    if (Array.isArray(raw.options)) {
      resolvedOptions = raw.options.map(opt => ({ value: opt, label: opt }));
    } else if (typeof raw.options === 'object') {
      resolvedOptions = Object.entries(raw.options as Record<string, string>).map(([value, label]) => ({
        value,
        label
      }));
    } else if (typeof raw.options === 'string') {
      unresolvedDropdownKey = raw.options;
    }
  }

  return {
    moduleName,
    fieldName: raw.name,
    label: raw.vname || raw.label || raw.name,
    type: raw.type,
    dbType: raw.dbType || raw.db_type,
    required: !!raw.required,
    readonly: !!raw.readonly || !!raw.read_only,
    defaultValue: raw.default || raw.default_value,
    options: resolvedOptions,
    unresolvedDropdownKey,
    isRelationship: !!raw.is_relationship || !!raw.relationship,
    relationshipType: raw.relationship_type,
    relatedModule: raw.module || raw.related_module,
    isComputed: !!raw.computed || !!raw.is_computed,
    isCustom: !!raw.source && raw.source === 'custom',
    helpText: raw.help || raw.comment,
    raw: raw
  };
}
