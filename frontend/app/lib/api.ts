// API client for RetainX Dashboard using fetch (working version)

import {
  DashboardMetrics,
  AdvisorSummary,
  ClientSummary,
  AccountDetail,
  PerformanceData,
  AttritionDistribution,
  TopAdvisorAUM,
  ClientsParams,
  AdvisorsParams,
  AccountsParams
} from '../types'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000'

console.log('API_BASE_URL:', API_BASE_URL)

// Fetch wrapper with error handling
async function fetchAPI<T>(endpoint: string, params?: Record<string, any>): Promise<T> {
  const url = new URL(endpoint, API_BASE_URL)
  
  if (params) {
    Object.keys(params).forEach(key => {
      if (params[key] !== undefined && params[key] !== null) {
        url.searchParams.append(key, params[key].toString())
      }
    })
  }

  console.log(`API Request: GET ${url}`)
  
  try {
    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })
    
    console.log(`Response status: ${response.status}`)
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    
    const data = await response.json()
    console.log('Response received successfully')
    return data
  } catch (error) {
    console.error('API request failed:', error)
    throw error
  }
}

export class ApiClient {
  // Dashboard Metrics
  async getDashboardMetrics(): Promise<DashboardMetrics> {
    return fetchAPI<DashboardMetrics>('/api/dashboard/metrics')
  }

  // Advisors
  async getAdvisors(params: AdvisorsParams = {}): Promise<AdvisorSummary[]> {
    return fetchAPI<AdvisorSummary[]>('/api/advisors', params)
  }

  async getAdvisor(advisorId: string): Promise<AdvisorSummary> {
    return fetchAPI<AdvisorSummary>(`/api/advisors/${advisorId}`)
  }

  // Clients
  async getClients(params: ClientsParams = {}): Promise<ClientSummary[]> {
    return fetchAPI<ClientSummary[]>('/api/clients', params)
  }

  async getClient(clientId: string): Promise<ClientSummary> {
    return fetchAPI<ClientSummary>(`/api/clients/${clientId}`)
  }

  async getHighRiskClients(limit: number = 50): Promise<ClientSummary[]> {
    return fetchAPI<ClientSummary[]>('/api/high-risk-clients', { limit })
  }

  // Accounts
  async getAccounts(params: AccountsParams = {}): Promise<AccountDetail[]> {
    return fetchAPI<AccountDetail[]>('/api/accounts', params)
  }

  async getAccountPerformance(
    accountId: string, 
    days: number = 90
  ): Promise<PerformanceData[]> {
    return fetchAPI<PerformanceData[]>(`/api/performance/${accountId}`, { days })
  }

  // Analytics
  async getAttritionDistribution(): Promise<{ attrition_distribution: AttritionDistribution[] }> {
    return fetchAPI('/api/attrition/distribution')
  }

  async getAUMByAdvisor(limit: number = 10): Promise<{ top_advisors_by_aum: TopAdvisorAUM[] }> {
    return fetchAPI('/api/aum/by-advisor', { limit })
  }

  // Health Check
  async healthCheck(): Promise<{ message: string; status: string; timestamp: string }> {
    return fetchAPI('/')
  }
}

// Export singleton instance
export const apiClient = new ApiClient()

// Utility functions
export const formatCurrency = (amount: number, currency: string = 'USD'): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export const formatNumber = (num: number): string => {
  return new Intl.NumberFormat('en-US').format(num)
}

export const formatPercentage = (value: number, decimals: number = 1): string => {
  return `${(value * 100).toFixed(decimals)}%`
}

export const getAttritionRiskLevel = (score: number): 'low' | 'medium' | 'high' => {
  if (score <= 0.3) return 'low'
  if (score <= 0.7) return 'medium'
  return 'high'
}

export const getAttritionRiskColor = (score: number): string => {
  const level = getAttritionRiskLevel(score)
  switch (level) {
    case 'low': return 'text-success-600'
    case 'medium': return 'text-warning-600'
    case 'high': return 'text-danger-600'
    default: return 'text-gray-600'
  }
}

export const getAttritionRiskBadgeClass = (score: number): string => {
  const level = getAttritionRiskLevel(score)
  switch (level) {
    case 'low': return 'status-low-risk'
    case 'medium': return 'status-medium-risk'  
    case 'high': return 'status-high-risk'
    default: return 'bg-gray-100 text-gray-800'
  }
}