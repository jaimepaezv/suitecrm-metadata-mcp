export function normalizeModule(raw) {
    return {
        moduleName: raw.module_name,
        title: raw.name || raw.module_name,
        label: raw.label || raw.name,
        singularLabel: raw.singular_label || raw.label,
        isAvailable: raw.viewable,
        raw: raw
    };
}
export function normalizeField(moduleName, raw) {
    let resolvedOptions;
    let unresolvedDropdownKey;
    if (raw.options) {
        if (Array.isArray(raw.options)) {
            resolvedOptions = raw.options.map(opt => ({ value: opt, label: opt }));
        }
        else if (typeof raw.options === 'object') {
            resolvedOptions = Object.entries(raw.options).map(([value, label]) => ({
                value,
                label
            }));
        }
        else if (typeof raw.options === 'string') {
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
//# sourceMappingURL=normalizers.js.map