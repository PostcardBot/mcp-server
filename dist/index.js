#!/usr/bin/env node
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const index_js_1 = require("@modelcontextprotocol/sdk/server/index.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/server/stdio.js");
const types_js_1 = require("@modelcontextprotocol/sdk/types.js");
const client_js_1 = require("./client.js");
const tools_js_1 = require("./tools.js");
const design_tools_js_1 = require("./design-tools.js");
const version_js_1 = require("./version.js");
const apiKey = process.env.POSTCARDBOT_API_KEY;
if (!apiKey) {
    process.stderr.write('Error: POSTCARDBOT_API_KEY environment variable is required.\n' +
        'Get your API key at https://postcard.bot/account\n');
    process.exit(1);
}
const client = new client_js_1.PostcardBotClient(apiKey, process.env.POSTCARDBOT_API_URL || undefined);
const server = new index_js_1.Server({ name: '@postcardbot/mcp-server', version: version_js_1.VERSION }, { capabilities: { tools: {} } });
server.setRequestHandler(types_js_1.ListToolsRequestSchema, async () => ({
    tools: tools_js_1.TOOLS,
}));
server.setRequestHandler(types_js_1.CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    try {
        switch (name) {
            case 'create_design_proof':
            case 'get_design_proof':
            case 'send_approved_design':
                return await (0, design_tools_js_1.runDesignTool)(name, args, client);
            case 'preview_postcard': {
                const result = await client.previewPostcard(args);
                return { content: [{ type: 'text', text: 'Preview only — no balance deducted and no postcard sent.\n' + JSON.stringify(result, null, 2) }] };
            }
            case 'send_postcard': {
                const result = await client.sendPostcard(args);
                return {
                    content: [{
                            type: 'text',
                            text: [
                                result.status === 'pending_review' ? 'Postcard paid for and queued for review; not yet submitted for printing.' : 'Postcard accepted for printing; this does not confirm delivery.',
                                `Status: ${result.status}`,
                                result.message || null,
                                ``,
                                `ID: ${result.id}`,
                                result.size ? `Size: ${result.size}` : null,
                                `Expected delivery: ${result.expected_delivery_date || 'TBD'}`,
                                `Price: $${result.price.toFixed(2)}`,
                                result.pricing_tier ? `Pricing tier: ${result.pricing_tier.name} (${result.pricing_tier.source || 'current'})` : null,
                                `Balance remaining: $${result.balance_remaining.toFixed(2)}`,
                            ].filter(Boolean).join('\n'),
                        }],
                };
            }
            case 'bulk_send': {
                const result = await client.bulkSend(args);
                return {
                    content: [{
                            type: 'text',
                            text: [
                                `Bulk job queued!`,
                                ``,
                                `Bulk ID: ${result.bulk_id}`,
                                result.size ? `Size: ${result.size}` : null,
                                `Total recipients: ${result.total}`,
                                `Reserved cost: $${result.total_cost.toFixed(2)}`,
                                result.pricing_tier ? `Pricing tier: ${result.pricing_tier.name} (${result.pricing_tier.source || 'current'})` : null,
                                `Status: ${result.status}`,
                                ``,
                                `Processing is asynchronous; review holds can delay printing.`,
                                `Poll status: ${result.status_url}`,
                            ].filter(Boolean).join('\n'),
                        }],
                };
            }
            case 'check_balance': {
                const result = await client.getBalance();
                return {
                    content: [{
                            type: 'text',
                            text: [
                                `Balance: $${result.balance.toFixed(2)}`,
                                `Lifetime top-up: $${result.lifetime_top_up.toFixed(2)}`,
                                `Pricing tier: ${result.tier.name} (Tier ${result.tier.number}${result.pricing_source ? `, ${result.pricing_source}` : ''})`,
                                `  USA: $${result.current_pricing.usa.toFixed(2)}/postcard`,
                                ...(typeof result.current_pricing.usa_6x9 === 'number' ? [`  USA 6x9: $${result.current_pricing.usa_6x9.toFixed(2)}/postcard (full balance required)`] : []),
                                `  International: $${result.current_pricing.international.toFixed(2)}/postcard`,
                                ...(result.pricing_protected_until ? [`Previous rates protected until: ${result.pricing_protected_until}`] : []),
                                ``,
                                `Top up at: ${result.top_up_url}`,
                            ].join('\n'),
                        }],
                };
            }
            case 'get_pricing': {
                const result = await client.getPricing();
                return {
                    content: [{
                            type: 'text',
                            text: JSON.stringify(result, null, 2),
                        }],
                };
            }
            case 'list_webhooks': {
                const result = await client.listWebhooks();
                if (!result.webhooks.length) {
                    return {
                        content: [{ type: 'text', text: 'No webhooks registered. Use create_webhook to add one.' }],
                    };
                }
                const lines = [`${result.webhooks.length} webhook(s):`, ''];
                for (const wh of result.webhooks) {
                    lines.push(`${wh.id} — ${wh.url}`);
                    lines.push(`  Events: ${wh.events.join(', ')}`);
                    lines.push(`  Active: ${wh.active}`);
                    lines.push('');
                }
                return { content: [{ type: 'text', text: lines.join('\n') }] };
            }
            case 'create_webhook': {
                const typedArgs = args;
                const result = await client.createWebhook({ url: typedArgs.url, events: typedArgs.events });
                return {
                    content: [{
                            type: 'text',
                            text: [
                                `Webhook created!`,
                                ``,
                                `ID: ${result.id}`,
                                `URL: ${result.url}`,
                                `Events: ${result.events.join(', ')}`,
                                `Secret: ${result.secret}`,
                                ``,
                                `IMPORTANT: Save the secret above — it will not be shown again.`,
                                `Use it to verify webhook signatures (HMAC-SHA256 in X-PostcardBot-Signature header).`,
                            ].join('\n'),
                        }],
                };
            }
            case 'delete_webhook': {
                const typedArgs = args;
                await client.deleteWebhook(typedArgs.webhook_id);
                return {
                    content: [{ type: 'text', text: `Webhook ${typedArgs.webhook_id} deleted.` }],
                };
            }
            case 'check_status': {
                const typedArgs = args;
                if (typedArgs.postcard_id.startsWith('bulk_')) {
                    const result = await client.getBulkStatus(typedArgs.postcard_id);
                    return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) + '\nProcessed cards can still be awaiting review; this is not delivery confirmation.' }] };
                }
                const result = await client.getPostcardStatus(typedArgs.postcard_id);
                return {
                    content: [{
                            type: 'text',
                            text: [
                                `Postcard ${result.id}`,
                                result.size ? `Size: ${result.size}` : null,
                                `Status: ${result.status}`,
                                result.error ? `Reason: ${result.error}` : null,
                                result.refund ? `Refund: $${result.refund.amount.toFixed(2)} (${result.refund.kind})` : null,
                                result.queued_since ? `Queued since: ${result.queued_since}` : null,
                                `Delivery: ${result.delivery_status_label || result.delivery_status || 'pending'}`,
                                `Expected delivery: ${result.expected_delivery_date || 'TBD'}`,
                                `To: ${result.to.name}, ${result.to.city}, ${result.to.country}`,
                            ].filter(line => line !== null).join('\n'),
                        }],
                };
            }
            default:
                return {
                    content: [{ type: 'text', text: `Unknown tool: ${name}` }],
                    isError: true,
                };
        }
    }
    catch (error) {
        return {
            content: [{
                    type: 'text',
                    text: (error instanceof Error ? error.message : 'Request failed.').replaceAll(apiKey, '[redacted]') +
                        (name === 'send_approved_design' ? ' Check get_design_proof before retrying this exact approval.' : ''),
                }],
            isError: true,
        };
    }
});
async function main() {
    const transport = new stdio_js_1.StdioServerTransport();
    await server.connect(transport);
}
main().catch(() => {
    process.stderr.write('Unable to start the Postcard.bot MCP server.\n');
    process.exit(1);
});
//# sourceMappingURL=index.js.map