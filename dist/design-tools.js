"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DESIGN_TOOLS = exports.SIZE_FIELD = void 0;
exports.runDesignTool = runDesignTool;
const https = { type: 'string', pattern: '^https://', maxLength: 2048, description: 'Public HTTPS URL without credentials.' };
const address = {
    type: 'object', additionalProperties: false,
    required: ['name', 'address_line1', 'city', 'country'],
    properties: {
        name: { type: 'string', minLength: 1, maxLength: 40 },
        address_line1: { type: 'string', minLength: 1, maxLength: 50, description: 'Both street lines together can contain up to 50 characters.' },
        address_line2: { type: 'string', maxLength: 49 },
        city: { type: 'string', minLength: 1, maxLength: 100 },
        state: { type: 'string', maxLength: 100, description: 'Required for US addresses.' },
        zip: { type: 'string', maxLength: 20, description: 'Postal code. Use a valid ZIP for US addresses.' },
        country: { type: 'string', pattern: '^[A-Z]{2}$', description: 'Two-letter uppercase country code.' },
    },
};
const idPattern = /^design_[a-f0-9]{32}$/;
const hashPattern = /^[a-f0-9]{64}$/;
const designId = { type: 'string', pattern: idPattern.source, description: 'Exact design_id from create_design_proof.' };
exports.SIZE_FIELD = {
    type: 'string', enum: ['4x6', '6x9'], default: '4x6',
    description: 'Default 4x6 (standard). Choose 6x9 only on explicit request and only for US recipients. Large adds $0.25 to the US prepaid tier rate per card. The entire order must be covered by prepaid balance. Preview the selected size before ordering.',
};
exports.DESIGN_TOOLS = [
    {
        name: 'create_design_proof',
        title: 'Preview a custom postcard',
        description: 'Create a free 24-hour proof of one custom front and back without the Postcard.bot logo. Use your own logo or none. No subscription or design surcharge. Show both proof URLs, addresses, warnings and the quoted account price to the user before seeking approval. No payment or mailing on this call.',
        inputSchema: {
            type: 'object', additionalProperties: false,
            required: ['to', 'from', 'front', 'back'],
            properties: {
                size: exports.SIZE_FIELD,
                to: { ...address, description: 'Recipient mailing address.' },
                from: { ...address, description: 'Return address.' },
                front: {
                    type: 'object', additionalProperties: false, required: ['image_urls'],
                    properties: {
                        image_urls: { type: 'array', minItems: 1, maxItems: 4, items: https, description: 'One JPEG, PNG or WebP, or 2–4 images for a collage.' },
                        layout: { type: 'string', enum: ['full_bleed', 'bordered', 'collage'], default: 'full_bleed' },
                        caption: { type: 'string', maxLength: 70 },
                    },
                },
                back: {
                    type: 'object', additionalProperties: false,
                    properties: {
                        template: { type: 'string', enum: ['minimal', 'heritage', 'business', 'custom'], default: 'minimal' },
                        message: { type: 'string', maxLength: 350, description: 'Message for a built-in template. Include it in the artwork for custom backs.' },
                        artwork_url: { ...https, description: 'Required for custom backs. Keep postal zones clear. US 4x6 uses 1875×1275 px, US 6x9 uses 2775×1875 px, international uses 1795×1287 px.' },
                        qr_url: { ...https, description: 'Optional QR link for the business template.' },
                    },
                },
                brand: {
                    type: 'object', additionalProperties: false, required: ['name'],
                    description: 'Omit to use the saved profile or sender name. Pass name alone to omit a saved logo. Custom artwork includes any logo in the artwork itself.',
                    properties: {
                        name: { type: 'string', minLength: 1, maxLength: 50 },
                        logoUrl: { ...https, description: 'Optional URL for your own logo.' },
                        website: https, accent: { type: 'string', pattern: '^#[0-9a-fA-F]{6}$' },
                    },
                },
            },
        },
        annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true },
    },
    {
        name: 'get_design_proof',
        title: 'Check a custom proof or order',
        description: 'Retrieve your saved proof, both review images, quote, expiry and any accepted order. Use this to recover after an interrupted send. No charge.',
        inputSchema: {
            type: 'object', properties: { design_id: designId }, required: ['design_id'], additionalProperties: false,
        },
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    {
        name: 'send_approved_design',
        title: 'Order the approved custom postcard',
        description: 'Place one paid physical postcard order using prepaid balance at the quoted account rate. Only after the user explicitly approves both sides, the mailing details and price, submit the exact design_id and proof_hash with approved=true. Changes require a new proof and new approval. Repeating the same approval returns the existing order without another charge. A held order is already paid and awaits review.',
        inputSchema: {
            type: 'object', additionalProperties: false,
            required: ['design_id', 'proof_hash', 'approved'],
            properties: {
                design_id: designId,
                proof_hash: { type: 'string', pattern: hashPattern.source, description: 'Exact proof_hash the user approved.' },
                approved: { type: 'boolean', enum: [true], description: 'True only after explicit approval of this exact proof and price.' },
            },
        },
        annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true },
    },
];
function invalid(message) {
    return { isError: true, content: [{ type: 'text', text: message }] };
}
async function runDesignTool(name, args = {}, client) {
    let result;
    let instruction;
    if (name === 'create_design_proof') {
        result = await client.createDesignProof(args);
        instruction = 'Proof only. Show both sides and confirm the selected size, mailing details and price before ordering.';
    }
    else {
        const id = args.design_id;
        if (typeof id !== 'string' || !idPattern.test(id))
            return invalid('Use the exact design_id from the proof.');
        if (name === 'get_design_proof') {
            if (Object.keys(args).length !== 1)
                return invalid('Supply only design_id.');
            result = await client.getDesignProof(id);
            instruction = result.order ? 'This proof already has an order. Check its status.' : 'No order has been accepted for this proof.';
        }
        else if (name === 'send_approved_design') {
            if (args.approved !== true || typeof args.proof_hash !== 'string' || !hashPattern.test(args.proof_hash) ||
                Object.keys(args).length !== 3) {
                return invalid('Only design_id, proof_hash and approved=true are allowed after explicit user approval. For changes, create a new proof.');
            }
            result = await client.sendApprovedDesign(id, args.proof_hash);
            instruction = result.test_mode ? 'Test order only. No postcard will be mailed.' : 'Order recorded. Use get_design_proof to check progress.';
        }
        else {
            return invalid('Unknown design tool.');
        }
    }
    return { content: [{ type: 'text', text: instruction + '\n' + JSON.stringify(result) }], structuredContent: result };
}
//# sourceMappingURL=design-tools.js.map