import type { SendPostcardParams, SendPostcardResponse, BulkSendParams, BulkSendResponse, PostcardStatusResponse, PricingResponse, BalanceResponse, CreateWebhookParams, WebhookResponse, WebhookListResponse, PreviewPostcardResponse, BulkStatusResponse } from './types.js';
export declare class PostcardBotClient {
    private apiKey;
    private baseUrl;
    constructor(apiKey: string, baseUrl?: string);
    private request;
    createDesignProof(input: Record<string, unknown>): Promise<Record<string, unknown>>;
    getDesignProof(id: string): Promise<Record<string, unknown>>;
    sendApprovedDesign(id: string, hash: string): Promise<Record<string, unknown>>;
    sendPostcard(params: SendPostcardParams): Promise<SendPostcardResponse>;
    previewPostcard(params: SendPostcardParams): Promise<PreviewPostcardResponse>;
    getBulkStatus(id: string): Promise<BulkStatusResponse>;
    bulkSend(params: BulkSendParams): Promise<BulkSendResponse>;
    getPostcardStatus(id: string): Promise<PostcardStatusResponse>;
    getPricing(): Promise<PricingResponse>;
    getBalance(): Promise<BalanceResponse>;
    listWebhooks(): Promise<WebhookListResponse>;
    createWebhook(params: CreateWebhookParams): Promise<WebhookResponse>;
    deleteWebhook(id: string): Promise<{
        deleted: boolean;
    }>;
}
