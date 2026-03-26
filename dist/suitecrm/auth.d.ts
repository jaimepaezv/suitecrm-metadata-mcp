export declare class SuiteCrmAuth {
    private accessToken;
    private expiresAt;
    private baseUrl;
    constructor(baseUrl: string);
    clearToken(): void;
    getAccessToken(): Promise<string>;
    private getRequestBody;
}
