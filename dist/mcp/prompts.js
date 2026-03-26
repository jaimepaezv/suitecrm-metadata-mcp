export const PROMPTS = {
    inspect_module: {
        name: 'inspect_module',
        description: 'Create a prompt for inspecting and analyzing a specific SuiteCRM module.',
        arguments: [
            {
                name: 'moduleName',
                description: 'The name of the module to inspect',
                required: true,
            },
        ],
    },
    compare_modules: {
        name: 'compare_modules',
        description: 'Create a prompt for comparing two SuiteCRM modules.',
        arguments: [
            {
                name: 'moduleA',
                description: 'First module name',
                required: true,
            },
            {
                name: 'moduleB',
                description: 'Second module name',
                required: true,
            },
        ],
    },
    generate_field_mapping: {
        name: 'generate_field_mapping',
        description: 'Create a prompt for suggesting a field mapping between two modules.',
        arguments: [
            {
                name: 'sourceModule',
                description: 'The source module name',
                required: true,
            },
            {
                name: 'targetModule',
                description: 'The target module name',
                required: true,
            },
        ],
    },
};
export async function getPrompt(name, args) {
    switch (name) {
        case 'inspect_module':
            return {
                messages: [
                    {
                        role: 'user',
                        content: {
                            type: 'text',
                            text: `Actúa como un experto en SuiteCRM. Analiza el módulo '${args.moduleName}'. 
Inspecciona sus metadatos (puedes usar el recurso suitecrm://modules/${args.moduleName}/summary).
En tu respuesta:
- Describe el propósito funcional de este módulo.
- Identifica los 5-10 campos más críticos.
- Analiza sus relaciones con otros módulos clave.
- Advierte sobre campos obligatorios, IDs o tipos complejos (relate, enum).
- Sugiere cómo un agente debería interactuar con este módulo para operaciones comunes.`,
                        },
                    },
                ],
            };
        case 'compare_modules':
            return {
                messages: [
                    {
                        role: 'user',
                        content: {
                            type: 'text',
                            text: `Compara los módulos '${args.moduleA}' y '${args.moduleB}' de SuiteCRM.
Considera sus metadatos estructurales.
- ¿Qué campos comparten semánticamente?
- ¿Qué diferencias estructurales importantes hay (ej. tipos de datos distintos para campos similares)?
- ¿Hay riesgos de pérdida de datos si se mapean registros de uno a otro?
- ¿Cómo se manejan las relaciones similares en ambos?`,
                        },
                    },
                ],
            };
        case 'generate_field_mapping':
            return {
                messages: [
                    {
                        role: 'user',
                        content: {
                            type: 'text',
                            text: `Genera una sugerencia de mapeo de campos desde '${args.sourceModule}' hacia '${args.targetModule}'.
Analiza los metadatos de campos de ambos módulos.
Proporciona una tabla o lista con:
- Campo origen
- Campo destino sugerido
- Tipo de dato origen vs destino
- Nivel de confianza del mapeo (Low, Medium, High)
- Notas de transformación (ej. concatenar campos, conversión de fecha).`,
                        },
                    },
                ],
            };
        default:
            throw new Error(`Unknown prompt: ${name}`);
    }
}
//# sourceMappingURL=prompts.js.map