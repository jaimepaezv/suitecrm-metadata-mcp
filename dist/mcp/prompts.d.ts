export declare const PROMPTS: {
    inspect_module: {
        name: string;
        description: string;
        arguments: {
            name: string;
            description: string;
            required: boolean;
        }[];
    };
    compare_modules: {
        name: string;
        description: string;
        arguments: {
            name: string;
            description: string;
            required: boolean;
        }[];
    };
    generate_field_mapping: {
        name: string;
        description: string;
        arguments: {
            name: string;
            description: string;
            required: boolean;
        }[];
    };
};
export declare function getPrompt(name: string, args: Record<string, string>): Promise<{
    messages: {
        role: string;
        content: {
            type: string;
            text: string;
        };
    }[];
}>;
