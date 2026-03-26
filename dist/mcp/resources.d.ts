export declare function readResource(uri: string): Promise<{
    contents: {
        uri: string;
        mimeType: string;
        text: string;
    }[];
}>;
