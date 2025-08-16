// Simple API client using fetch for testing
import { DashboardMetrics, AdvisorSummary, ClientSummary } from '../types'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000'

console.log('Simple API - Base URL:', API_BASE_URL)

async function fetchAPI<T>(endpoint: string): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`
  console.log('Fetching:', url)
  
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })
    
    console.log('Response status:', response.status)
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    
    const data = await response.json()
    console.log('Response data:', data)
    return data
  } catch (error) {
    console.error('Fetch error:', error)
    throw error
  }
}

export const simpleApiClient = {
  getDashboardMetrics: (): Promise<DashboardMetrics> => fetchAPI('/api/dashboard/metrics'),
  getClients: (params: any = {}): Promise<ClientSummary[]> => {
    const searchParams = new URLSearchParams(params)
    return fetchAPI(`/api/clients?${searchParams}`)
  },
  getAdvisors: (params: any = {}): Promise<AdvisorSummary[]> => {
    const searchParams = new URLSearchParams(params)
    return fetchAPI(`/api/advisors?${searchParams}`)
  },
  getHighRiskClients: (limit: number = 10): Promise<ClientSummary[]> => 
    fetchAPI(`/api/high-risk-clients?limit=${limit}`),
}