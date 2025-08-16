'use client'

import { useState, useEffect } from 'react'
import DashboardHeader from './components/DashboardHeader'
import MetricsGrid from './components/MetricsGrid'
import ClientsTable from './components/ClientsTable'
import AdvisorsTable from './components/AdvisorsTable'
import AttritionChart from './components/AttritionChart'
import AUMByAdvisorChart from './components/AUMByAdvisorChart'
import LoadingSpinner from './components/LoadingSpinner'
import { apiClient } from './lib/api'
import { DashboardMetrics, ClientSummary, AdvisorSummary } from './types'

export default function Dashboard() {
  const [loading, setLoading] = useState(true)
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null)
  const [clients, setClients] = useState<ClientSummary[]>([])
  const [advisors, setAdvisors] = useState<AdvisorSummary[]>([])
  const [highRiskClients, setHighRiskClients] = useState<ClientSummary[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)

      // Load all dashboard data in parallel
      const [
        metricsResponse,
        clientsResponse,
        advisorsResponse,
        highRiskResponse
      ] = await Promise.all([
        apiClient.getDashboardMetrics(),
        apiClient.getClients({ limit: 20, sort_by: 'attrition_score', sort_order: 'desc' }),
        apiClient.getAdvisors({ limit: 15, sort_by: 'total_aum', sort_order: 'desc' }),
        apiClient.getHighRiskClients(10)
      ])

      setMetrics(metricsResponse)
      setClients(clientsResponse)
      setAdvisors(advisorsResponse)
      setHighRiskClients(highRiskResponse)

    } catch (err) {
      setError('Failed to load dashboard data. Please check your API connection.')
      console.error('Dashboard data loading error:', err)
    } finally {
      setLoading(false)
    }
  }


  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-red-600 text-lg font-semibold mb-2">Error Loading Dashboard</div>
          <div className="text-gray-600 mb-4">{error}</div>
          <button 
            onClick={loadDashboardData}
            className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg transition-colors mr-4"
          >
            Retry
          </button>
          <button 
            onClick={async () => {
              console.log('=== DEBUG API TEST ===')
              try {
                const response = await fetch('http://localhost:8000/api/dashboard/metrics')
                console.log('Status:', response.status)
                const data = await response.json()
                console.log('Data:', data)
                alert(`SUCCESS: ${JSON.stringify(data).substring(0, 100)}...`)
              } catch (err) {
                console.error('Error:', err)
                alert(`ERROR: ${err}`)
              }
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            Debug API
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <DashboardHeader />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Page Title and Subtitle */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-slate-900 mb-2">Portfolio Overview</h2>
          <p className="text-slate-600">Monitor client retention metrics and advisor performance in real-time</p>
        </div>

        {/* Metrics Overview */}
        {metrics && (
          <div className="mb-10">
            <MetricsGrid metrics={metrics} />
          </div>
        )}

        {/* Analytics Section */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold text-slate-900">Analytics & Insights</h3>
            <div className="flex space-x-3">
              <button className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-600 hover:text-slate-900 hover:border-slate-300 transition-colors text-sm font-medium">
                Export
              </button>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium">
                Refresh Data
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white rounded-2xl shadow-lg border border-slate-100 p-8 hover:shadow-xl transition-shadow duration-300">
              <div className="flex items-center justify-between mb-6">
                <h4 className="text-xl font-semibold text-slate-900">Risk Distribution</h4>
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              </div>
              <AttritionChart />
            </div>

            <div className="bg-white rounded-2xl shadow-lg border border-slate-100 p-8 hover:shadow-xl transition-shadow duration-300">
              <div className="flex items-center justify-between mb-6">
                <h4 className="text-xl font-semibold text-slate-900">Top Performers</h4>
                <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
              </div>
              <AUMByAdvisorChart />
            </div>
          </div>
        </div>

        {/* Client Management Section */}
        <div className="mb-10">
          <h3 className="text-2xl font-bold text-slate-900 mb-6">Client Management</h3>
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            {/* High Risk Clients */}
            <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden hover:shadow-xl transition-shadow duration-300">
              <div className="px-8 py-6 border-b border-slate-100 bg-gradient-to-r from-red-50 to-orange-50">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
                    <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="text-xl font-semibold text-slate-900">High-Risk Clients</h4>
                    <p className="text-sm text-slate-600">Require immediate attention (&gt;70% risk score)</p>
                  </div>
                </div>
              </div>
              <div className="overflow-hidden">
                <ClientsTable 
                  clients={highRiskClients} 
                  showAdvisor={true}
                  compact={true}
                />
              </div>
            </div>

            {/* All Clients */}
            <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden hover:shadow-xl transition-shadow duration-300">
              <div className="px-8 py-6 border-b border-slate-100">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="text-xl font-semibold text-slate-900">All Clients by Risk</h4>
                    <p className="text-sm text-slate-600">Sorted by attrition score (highest first)</p>
                  </div>
                </div>
              </div>
              <div className="overflow-hidden">
                <ClientsTable 
                  clients={clients} 
                  showAdvisor={false}
                  compact={true}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Advisor Performance */}
        <div className="mb-10">
          <h3 className="text-2xl font-bold text-slate-900 mb-6">Advisor Performance</h3>
          <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden hover:shadow-xl transition-shadow duration-300">
            <div className="px-8 py-6 border-b border-slate-100">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                  <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <div>
                  <h4 className="text-xl font-semibold text-slate-900">Top Advisors</h4>
                  <p className="text-sm text-slate-600">Ranked by Assets Under Management</p>
                </div>
              </div>
            </div>
            <div className="overflow-hidden">
              <AdvisorsTable advisors={advisors} />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center py-8 border-t border-slate-200">
          <div className="max-w-md mx-auto">
            <p className="text-slate-600 text-sm font-medium mb-2">
              RetainX Analytics Platform
            </p>
            <p className="text-slate-500 text-xs">
              Real-time client retention insights and advisor performance monitoring
            </p>
            <div className="mt-4 flex justify-center space-x-6">
              <span className="text-xs text-slate-400">Last updated: {new Date().toLocaleString()}</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}