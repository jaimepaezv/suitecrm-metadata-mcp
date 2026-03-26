/**
 * SuiteCRM OAuth2 Response
 */
export interface OAuthTokenResponse {
    access_token: string;
    expires_in: number;
    token_type: string;
    refresh_token?: string;
}
/**
 * SuiteCRM Raw Module Entry
 */
export interface RawModuleMetadata {
    id: string;
    module_name: string;
    viewable: boolean;
    creatable: boolean;
    [key: string]: any;
}
/**
 * SuiteCRM Raw Field Metadata
 */
export interface RawFieldMetadata {
    name: string;
    vname: string;
    type: string;
    dbType?: string;
    len?: string | number;
    required?: boolean;
    readonly?: boolean;
    default?: any;
    options?: string | string[] | Record<string, string>;
    is_relationship?: boolean;
    relationship_type?: string;
    module?: string;
    computed?: boolean;
    source?: string;
    help?: string;
    comment?: string;
    [key: string]: any;
}
/**
 * Normalized Module Metadata
 */
export interface NormalizedModuleMetadata {
    moduleName: string;
    title?: string;
    label?: string;
    singularLabel?: string;
    isAvailable?: boolean;
    raw?: any;
}
/**
 * Normalized Field Metadata
 */
export interface NormalizedFieldMetadata {
    moduleName: string;
    fieldName: string;
    label?: string;
    type?: string;
    dbType?: string;
    required?: boolean;
    readonly?: boolean;
    defaultValue?: any;
    options?: Array<{
        value: string;
        label?: string;
    }> | undefined;
    unresolvedDropdownKey?: string;
    isRelationship?: boolean;
    relationshipType?: string;
    relatedModule?: string;
    isComputed?: boolean;
    isCustom?: boolean;
    helpText?: string;
    raw: any;
}
/**
 * Cache Entry for Metadata
 */
export interface MetadataCacheEntry<T> {
    data: T;
    timestamp: string;
    isHit: boolean;
}
