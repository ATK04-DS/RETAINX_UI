'use client'

import { useState, useEffect } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { apiClient, formatCurrency } from '../lib/api'
import { TopAdvisorAUM } from '../types'
import LoadingSpinner from './LoadingSpinner'

export default function AUMByAdvisorChart() {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadAUMData()
  }, [])

  const loadAUMData = async () => {
    try {
      setLoading(true)
      const response = await apiClient.getAUMByAdvisor(8) // Top 8 advisors
      
      // Transform data for recharts
      const chartData = response.top_advisors_by_aum.map((item: TopAdvisorAUM) => ({
        name: item.advisor_name.split(' ')[0], // First name only for space
        'AUM (M)': Math.round(item.total_aum / 1000000), // Convert to millions
        clients: item.client_count,
        attrition_score: item.attrition_score,
        full_name: item.advisor_name,
        actual_aum: item.total_aum,
      }))
      
      setData(chartData)
    } catch (err) {
      setError('Failed to load AUM data')
      console.error('AUM chart error:', err)
    } finally {
      setLoading(false)
    }
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium">{data.full_name}</p>
          <p className="text-sm text-gray-600">
            AUM: {formatCurrency(data.actual_aum)}
          </p>
          <p className="text-sm text-gray-600">
            Clients: {data.clients}
          </p>
          <p className="text-sm text-gray-600">
            Risk Score: {(data.attrition_score * 100).toFixed(1)}%
          </p>
        </div>
      )
    }
    return null
  }

  if (loading) {
    return (
      <div className="h-64 flex items-center justify-center">
        <LoadingSpinner size="sm" text="Loading chart..." />
      </div>
    )
  }

  if (error || !data.length) {
    return (
      <div className="h-64 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500">Unable to load AUM data</p>
          <button 
            onClick={loadAUMData}
            className="mt-2 text-primary-600 hover:text-primary-700 text-sm"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis 
            dataKey="name" 
            stroke="#6b7280"
            fontSize={12}
            angle={-45}
            textAnchor="end"
            height={60}
          />
          <YAxis 
            stroke="#6b7280"
            fontSize={12}
            label={{ 
              value: 'AUM (Millions $)', 
              angle: -90, 
              position: 'insideLeft',
              style: { textAnchor: 'middle' }
            }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar 
            dataKey="AUM (M)" 
            fill="#3b82f6"
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}