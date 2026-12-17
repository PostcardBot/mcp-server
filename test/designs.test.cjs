// Run npm test. Exercise the compiled binary with the real MCP stdio transport
// and an ephemeral loopback-only API. No account, external credentials or orders.
const assert = require('node:assert/strict')
const { test } = require('node:test')
const { createServer } = require('node:http')
const { once } = require('node:events')
const path = require('node:path')
const { randomUUID } = require('node:crypto')
const { Client } = require('@modelcontextprotocol/sdk/client/index.js')
const { StdioClientTransport } = require('@modelcontextprotocol/sdk/client/stdio.js')
const { version } = require('../package.json')

test('custom orders require an exact proof and explicit approval', async () => {
  const key = 'fixture-' + randomUUID()
  const proof = { design_id: 'design_' + '1'.repeat(32), proof_hash: 'a'.repeat(64), currency: 'USD',
    price: 2.99, requires_subscription: false, front_url: 'https://example.invalid/front.png',
    back_url: 'https://example.invalid/back.png', warnings: ['Reserved address area'] }
  const address = { name: 'Example', address_line1: '1 Main St', city: 'Test', state: 'CA', zip: '94040', country: 'US' }
  const draft = { to: address, from: address, brand: { name: 'Sample' }, front: { image_urls: [proof.front_url] },
    back: { template: 'custom', artwork_url: proof.back_url } }
  const ref = { design_id: proof.design_id }
  const approval = { ...ref, proof_hash: proof.proof_hash, approved: true }
  const requests = []
  const api = '/api/v1'
  const design = api + '/designs/' + proof.design_id
  let order = null, debits = 0
  const server = createServer(async (req, res) => {
    const data = []
    for await (const chunk of req) data.push(chunk)
    const body = data.length ? JSON.parse(Buffer.concat(data).toString('utf8')) : null
    const respond = (json, status = 200) => {
      res.writeHead(status, { 'content-type': 'application/json' })
      res.end(JSON.stringify(json))
    }
    if (req.headers.authorization !== 'Bearer ' + key || req.headers['user-agent'] !== '@postcardbot/mcp-server/' + version) {
      return respond({ error: 'Unexpected client identity' }, 401)
    }
    requests.push({ url: req.url, method: req.method, body })
    if (req.url === api + '/designs' && req.method === 'POST') return respond(proof, 201)
    if (req.url === design && req.method === 'GET') return respond({ ...proof, order })
    if (req.url === design + '/send' && req.method === 'POST') {
      if (body.proof_hash !== proof.proof_hash) return respond({ error: 'Hash changed' }, 409)
      if (!order) {
        order = { id: 'wl_example', status: 'held', price: proof.price, currency: 'USD' }
        debits++
      }
      return respond(order, 202)
    }
    if (req.url === api + '/postcards/preview') return respond({ will_send: false, mode: 'preview' })
    if (req.url === api + '/postcards/bulk/bulk_fixture') return respond({ bulk_id: 'bulk_fixture', status: 'awaiting_review' })
    if (req.url === api + '/postcards') return respond({ id: 'example', status: 'pending_review', price: 2.99, balance_remaining: 0 }, 202)
    return respond({ error: 'Test-only reflected credential ' + key }, 404)
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const agent = new Client({ name: 'offline', version: '1' })
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [process.env.MCP_TEST_ENTRY || path.resolve(__dirname, '../dist/index.js')],
    env: { POSTCARDBOT_API_KEY: key, POSTCARDBOT_API_URL: 'http://127.0.0.1:' + server.address().port },
  })
  async function call(name, args) {
    const result = await agent.callTool({ name, arguments: args })
    assert(!JSON.stringify(result).includes(key), 'A tool result contained the API key')
    return result
  }
  try {
    await agent.connect(transport)
    assert.equal(agent.getServerVersion().version, version)
    const { tools } = await agent.listTools()
    assert.equal(tools.length, 12)
    assert.equal(new Set(tools.map(t => t.name)).size, tools.length)
    const byName = Object.fromEntries(tools.map(tool => [tool.name, tool]))
    for(const name of ['create_design_proof','preview_postcard','send_postcard','bulk_send']){
      assert.deepEqual(byName[name].inputSchema.properties.size.enum,['4x6','6x9'])
      assert.equal(byName[name].inputSchema.properties.size.default,'4x6')
    }
    draft.size = '6x9'
    assert.equal(byName.get_design_proof.annotations.readOnlyHint, true)
    assert.equal(byName.create_design_proof.annotations.idempotentHint, false)
    assert.equal(byName.send_approved_design.annotations.idempotentHint, true)
    assert.equal(byName.send_approved_design.annotations.destructiveHint, true)
    assert.deepEqual(byName.send_approved_design.inputSchema.properties.approved.enum, [true])
    assert.deepEqual((await call('create_design_proof', draft)).structuredContent, proof)
    assert.deepEqual(requests[0].body, draft)
    assert.equal((await call('get_design_proof', ref)).structuredContent.order, null)
    assert.equal((await call('get_design_proof', { design_id: '../bad' })).isError, true)
    for (const invalid of [
      { ...approval, approved: 'true' }, { ...approval, approved: false },
      { ...approval, price: 0 }, { ...approval, image_url: proof.front_url },
      { ...approval, proof_hash: 'invalid' }, { ...ref, proof_hash: proof.proof_hash },
    ]) assert.equal((await call('send_approved_design', invalid)).isError, true)
    assert.equal(requests.length, 2)
    assert.equal((await call('send_approved_design', { ...approval, proof_hash: 'b'.repeat(64) })).isError, true)
    assert.equal(debits, 0)
    const placed = await call('send_approved_design', approval)
    assert.deepEqual(placed.structuredContent, order)
    assert.deepEqual(requests.at(-1), { url: design + '/send', method: 'POST', body: { proof_hash: proof.proof_hash } })
    assert.equal((await call('send_approved_design', approval)).structuredContent.id, order.id)
    assert.deepEqual((await call('get_design_proof', ref)).structuredContent.order, order)
    assert.equal(debits, 1)
    const reflected = await call('get_design_proof', { design_id: 'design_' + '2'.repeat(32) })
    assert.equal(reflected.isError, true)
    const plain = { from: address, to: address, image_url: proof.front_url, message: 'Hello' }
    assert.match((await call('preview_postcard', plain)).content[0].text, /Preview only/)
    assert.match((await call('send_postcard', plain)).content[0].text, /pending_review/)
    assert.match((await call('check_status', { postcard_id: 'bulk_fixture' })).content[0].text, /awaiting_review/)
  } finally {
    await agent.close()
    server.close()
  }
})
