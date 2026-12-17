import type { Tool } from '@modelcontextprotocol/sdk/types.js';
export declare const SIZE_FIELD: {
    type: string;
    enum: string[];
    default: string;
    description: string;
};
export declare const DESIGN_TOOLS: Tool[];
type Payload = Record<string, unknown>;
export interface DesignClient {
    createDesignProof(input: Payload): Promise<Payload>;
    getDesignProof(id: string): Promise<Payload>;
    sendApprovedDesign(id: string, hash: string): Promise<Payload>;
}
export declare function runDesignTool(name: string, args: Payload | undefined, client: DesignClient): Promise<{
    isError: boolean;
    content: {
        type: "text";
        text: string;
    }[];
} | {
    content: {
        type: "text";
        text: string;
    }[];
    structuredContent: Payload;
}>;
export {};
