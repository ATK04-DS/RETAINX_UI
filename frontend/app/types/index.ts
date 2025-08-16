// Type definitions for RetainX Dashboard

export interface DashboardMetrics {
  total_aum: number
  total_clients: number
  total_advisors: number
  total_accounts: number
  high_risk_clients: number
  high_risk_advisors: number
  avg_client_attrition: number
  avg_advisor_attrition: number
}

export interface AdvisorSummary {
  advisor_id: string
  advisor_name: string
  advisor_reference_number: string
  attrition_score: number
  total_aum: number
  client_count: number
  total_accounts: number
  avg_client_attrition: number
}

export interface ClientSummary {
  client_id: string
  client_name: string
  client_reference_number: string
  advisor_id: string
  advisor_name: string
  attrition_score: number
  total_aum: number
  account_count: number
  client_type: string
  onboarding_date: string
}

export interface AccountDetail {
  account_id: string
  account_reference_number: string
  account_name: string
  client_id: string
  advisor_id: string
  account_type: string
  aum: number
  currency: string
  status: string
  opening_date: string
  risk_level: string
}

export interface PerformanceData {
  account_id: string
  performance_date: string
  aum_value: number
  return_rate: number
  benchmark_return: number
}

export interface AttritionDistribution {
  entity_type: string
  low_risk: number
  medium_risk: number
  high_risk: number
}

export interface TopAdvisorAUM {
  advisor_name: string
  total_aum: number
  attrition_score: number
  client_count: number
}

// API request parameter types
export interface PaginationParams {
  limit?: number
  offset?: number
}

export interface SortParams {
  sort_by?: string
  sort_order?: 'asc' | 'desc'
}

export interface ClientsParams extends PaginationParams, SortParams {
  advisor_id?: string
  min_attrition?: number
  max_attrition?: number
}

export interface AdvisorsParams extends PaginationParams, SortParams {
  min_attrition?: number
  max_attrition?: number
}

export interface AccountsParams extends PaginationParams, SortParams {
  client_id?: string
  advisor_id?: string
  account_type?: string
  status?: string
}