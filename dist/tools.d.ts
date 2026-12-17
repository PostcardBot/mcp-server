export declare const TOOLS: ({
    inputSchema: {
        [x: string]: unknown;
        type: "object";
        properties?: {
            [x: string]: object;
        } | undefined;
        required?: string[] | undefined;
    };
    name: string;
    description?: string | undefined;
    outputSchema?: {
        [x: string]: unknown;
        type: "object";
        properties?: {
            [x: string]: object;
        } | undefined;
        required?: string[] | undefined;
    } | undefined;
    annotations?: {
        title?: string | undefined;
        readOnlyHint?: boolean | undefined;
        destructiveHint?: boolean | undefined;
        idempotentHint?: boolean | undefined;
        openWorldHint?: boolean | undefined;
    } | undefined;
    execution?: {
        taskSupport?: "optional" | "required" | "forbidden" | undefined;
    } | undefined;
    _meta?: {
        [x: string]: unknown;
    } | undefined;
    icons?: {
        src: string;
        mimeType?: string | undefined;
        sizes?: string[] | undefined;
        theme?: "light" | "dark" | undefined;
    }[] | undefined;
    title?: string | undefined;
} | {
    name: string;
    description: string;
    inputSchema: {
        type: "object";
        properties: {
            image_fit_mode: {
                type: string;
                enum: string[];
                description: string;
            };
            size: {
                type: string;
                enum: string[];
                default: string;
                description: string;
            };
            message: {
                type: string;
                maxLength: number;
                description: string;
            };
            image_url: {
                type: string;
                description: string;
            };
            back_template: {
                type: string;
                enum: string[];
                description: string;
            };
            to: {
                description: string;
                type: "object";
                properties: {
                    name: {
                        type: string;
                        maxLength: number;
                        description: string;
                    };
                    address_line1: {
                        type: string;
                        maxLength: number;
                        description: string;
                    };
                    address_line2: {
                        type: string;
                        maxLength: number;
                        description: string;
                    };
                    city: {
                        type: string;
                        description: string;
                    };
                    state: {
                        type: string;
                        description: string;
                    };
                    zip: {
                        type: string;
                        description: string;
                    };
                    country: {
                        type: string;
                        description: string;
                    };
                };
                required: string[];
            };
            from: {
                description: string;
                type: "object";
                properties: {
                    name: {
                        type: string;
                        maxLength: number;
                        description: string;
                    };
                    address_line1: {
                        type: string;
                        maxLength: number;
                        description: string;
                    };
                    address_line2: {
                        type: string;
                        maxLength: number;
                        description: string;
                    };
                    city: {
                        type: string;
                        description: string;
                    };
                    state: {
                        type: string;
                        description: string;
                    };
                    zip: {
                        type: string;
                        description: string;
                    };
                    country: {
                        type: string;
                        description: string;
                    };
                };
                required: string[];
            };
        };
        required: string[];
    };
    annotations: {
        readOnlyHint: boolean;
        destructiveHint: boolean;
        idempotentHint: boolean;
        openWorldHint: boolean;
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: "object";
        properties: {
            postcard_id?: undefined;
        };
        required?: undefined;
    };
    annotations: {
        readOnlyHint: boolean;
        destructiveHint: boolean;
        idempotentHint: boolean;
        openWorldHint: boolean;
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: "object";
        properties: {
            size: {
                type: string;
                enum: string[];
                default: string;
                description: string;
            };
            message: {
                type: string;
                maxLength: number;
                description: string;
            };
            image_url: {
                type: string;
                description: string;
            };
            back_template: {
                type: string;
                enum: string[];
                description: string;
            };
            recipients: {
                type: string;
                minItems: number;
                maxItems: number;
                items: {
                    type: "object";
                    properties: {
                        name: {
                            type: string;
                            maxLength: number;
                            description: string;
                        };
                        address_line1: {
                            type: string;
                            maxLength: number;
                            description: string;
                        };
                        address_line2: {
                            type: string;
                            maxLength: number;
                            description: string;
                        };
                        city: {
                            type: string;
                            description: string;
                        };
                        state: {
                            type: string;
                            description: string;
                        };
                        zip: {
                            type: string;
                            description: string;
                        };
                        country: {
                            type: string;
                            description: string;
                        };
                    };
                    required: string[];
                };
            };
            from: {
                type: "object";
                properties: {
                    name: {
                        type: string;
                        maxLength: number;
                        description: string;
                    };
                    address_line1: {
                        type: string;
                        maxLength: number;
                        description: string;
                    };
                    address_line2: {
                        type: string;
                        maxLength: number;
                        description: string;
                    };
                    city: {
                        type: string;
                        description: string;
                    };
                    state: {
                        type: string;
                        description: string;
                    };
                    zip: {
                        type: string;
                        description: string;
                    };
                    country: {
                        type: string;
                        description: string;
                    };
                };
                required: string[];
            };
            postcard_id?: undefined;
        };
        required: string[];
    };
    annotations: {
        readOnlyHint: boolean;
        destructiveHint: boolean;
        idempotentHint: boolean;
        openWorldHint: boolean;
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: "object";
        properties: {
            postcard_id: {
                type: string;
                minLength: number;
                description: string;
            };
        };
        required: string[];
    };
    annotations: {
        readOnlyHint: boolean;
        destructiveHint: boolean;
        idempotentHint: boolean;
        openWorldHint: boolean;
    };
})[];
