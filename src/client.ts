import type {
  SendPostcardParams,
  SendPostcardResponse,
  BulkSendParams,
  BulkSendResponse,
  PostcardStatusResponse,
  PricingResponse,
  BalanceResponse,
  CreateWebhookParams,
  WebhookResponse,
  WebhookListResponse,
  PreviewPostcardResponse,
  BulkStatusResponse,
} from './types.js'
import { VERSION } from './version.js'

const DEFAULT_BASE_URL = 'https://postcard.bot'

export class PostcardBotClient {
  private apiKey: string
  private baseUrl: string

  constructor(apiKey: string, baseUrl?: string) {
    this.apiKey = apiKey
    this.baseUrl = (baseUrl || DEFAULT_BASE_URL).replace(/\/+$/, '')
  }

  private async request<T>(method: string, path: string, body?: unknown): Promise<T> {
    const url = `${this.baseUrl}/api/v1${path}`
    const res = await fetch(url, {
      method,
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        'User-Agent': `@postcardbot/mcp-server/${VERSION}`,
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
      signal: AbortSignal.timeout(30000),
      redirect: 'error',
    })

    const data = await res.text().then(text => JSON.parse(text.replaceAll(this.apiKey, '[redacted]'))).catch(() => {
      throw new Error(`HTTP ${res.status}: the API returned a non-JSON response`)
    })

    if (!res.ok) {
      const errorMsg = data.error || `API error: ${res.status}`
      const details = data.details ? ` - ${data.details}` : ''
      const balanceInfo = data.balance !== undefined
        ? ` (balance: $${data.balance}, price: $${data.price})`
        : ''
      throw new Error(`${errorMsg}${details}${balanceInfo}`)
    }

    return data as T
  }

  async createDesignProof(input: Record<string, unknown>) {
    return this.request<Record<string, unknown>>('POST', '/designs', input)
  }

  async getDesignProof(id: string) {
    return this.request<Record<string, unknown>>('GET', '/designs/' + encodeURIComponent(id))
  }

  async sendApprovedDesign(id: string, hash: string) {
    return this.request<Record<string, unknown>>('POST', '/designs/' + encodeURIComponent(id) + '/send', { proof_hash: hash })
  }

  async sendPostcard(params: SendPostcardParams): Promise<SendPostcardResponse> {
    return this.request<SendPostcardResponse>('POST', '/postcards', params)
  }

  async previewPostcard(params: SendPostcardParams): Promise<PreviewPostcardResponse> {
    return this.request<PreviewPostcardResponse>('POST', '/postcards/preview', params)
  }

  async getBulkStatus(id: string): Promise<BulkStatusResponse> {
    return this.request<BulkStatusResponse>('GET', `/postcards/bulk/${encodeURIComponent(id)}`)
  }

  async bulkSend(params: BulkSendParams): Promise<BulkSendResponse> {
    return this.request<BulkSendResponse>('POST', '/postcards/bulk', params)
  }

  async getPostcardStatus(id: string): Promise<PostcardStatusResponse> {
    return this.request<PostcardStatusResponse>('GET', `/postcards/${encodeURIComponent(id)}`)
  }

  async getPricing(): Promise<PricingResponse> {
    return this.request<PricingResponse>('GET', '/pricing')
  }

  async getBalance(): Promise<BalanceResponse> {
    return this.request<BalanceResponse>('GET', '/balance')
  }

  async listWebhooks(): Promise<WebhookListResponse> {
    return this.request<WebhookListResponse>('GET', '/webhooks')
  }

  async createWebhook(params: CreateWebhookParams): Promise<WebhookResponse> {
    return this.request<WebhookResponse>('POST', '/webhooks', params)
  }

  async deleteWebhook(id: string): Promise<{ deleted: boolean }> {
    return this.request<{ deleted: boolean }>('DELETE', `/webhooks/${encodeURIComponent(id)}`)
  }
}
