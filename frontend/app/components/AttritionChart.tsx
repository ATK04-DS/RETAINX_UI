'use client'

import { useState, useEffect } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { apiClient } from '../lib/api'
import { AttritionDistribution } from '../types'
import LoadingSpinner from './LoadingSpinner'

export default function AttritionChart() {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadAttritionData()
  }, [])

  const loadAttritionData = async () => {
    try {
      setLoading(true)
      const response = await apiClient.getAttritionDistribution()
      
      // Transform data for recharts
      const chartData = response.attrition_distribution.map((item: AttritionDistribution) => ({
        name: item.entity_type,
        'Low Risk': item.low_risk,
        'Medium Risk': item.medium_risk,
        'High Risk': item.high_risk,
      }))
      
      setData(chartData)
    } catch (err) {
      setError('Failed to load attrition data')
      console.error('Attrition chart error:', err)
    } finally {
      setLoading(false)
    }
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
          <p className="text-gray-500">Unable to load attrition data</p>
          <button 
            onClick={loadAttritionData}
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
          />
          <YAxis 
            stroke="#6b7280"
            fontSize={12}
          />
          <Tooltip 
            contentStyle={{
              backgroundColor: 'white',
              border: '1px solid #e5e7eb',
              borderRadius: '6px',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
            }}
          />
          <Legend />
          <Bar 
            dataKey="Low Risk" 
            fill="#22c55e" 
            radius={[2, 2, 0, 0]}
          />
          <Bar 
            dataKey="Medium Risk" 
            fill="#f59e0b" 
            radius={[2, 2, 0, 0]}
          />
          <Bar 
            dataKey="High Risk" 
            fill="#ef4444" 
            radius={[2, 2, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}