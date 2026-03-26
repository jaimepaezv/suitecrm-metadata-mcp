import { RawModuleMetadata, RawFieldMetadata, NormalizedModuleMetadata, NormalizedFieldMetadata } from './types.js';
export declare function normalizeModule(raw: RawModuleMetadata): NormalizedModuleMetadata;
export declare function normalizeField(moduleName: string, raw: RawFieldMetadata): NormalizedFieldMetadata;
