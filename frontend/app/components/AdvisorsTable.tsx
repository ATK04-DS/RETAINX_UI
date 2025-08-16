'use client'

import { AdvisorSummary } from '../types'
import { formatCurrency, formatPercentage, getAttritionRiskBadgeClass, getAttritionRiskLevel } from '../lib/api'

interface AdvisorsTableProps {
  advisors: AdvisorSummary[]
}

export default function AdvisorsTable({ advisors }: AdvisorsTableProps) {
  if (!advisors || advisors.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No advisors data available
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="table-header">Advisor</th>
            <th className="table-header">Total AUM</th>
            <th className="table-header">Clients</th>
            <th className="table-header">Accounts</th>
            <th className="table-header">Advisor Risk</th>
            <th className="table-header">Avg Client Risk</th>
            <th className="table-header">Risk Level</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {advisors.map((advisor) => {
            const riskLevel = getAttritionRiskLevel(advisor.attrition_score)
            
            return (
              <tr key={advisor.advisor_id} className="hover:bg-gray-50 transition-colors">
                <td className="table-cell">
                  <div>
                    <div className="font-medium text-gray-900">{advisor.advisor_name}</div>
                    <div className="text-sm text-gray-500">{advisor.advisor_reference_number}</div>
                  </div>
                </td>
                <td className="table-cell">
                  <div className="font-medium text-gray-900">
                    {formatCurrency(advisor.total_aum)}
                  </div>
                </td>
                <td className="table-cell">
                  <span className="text-gray-900">{advisor.client_count}</span>
                </td>
                <td className="table-cell">
                  <span className="text-gray-900">{advisor.total_accounts}</span>
                </td>
                <td className="table-cell">
                  <span className={`font-medium ${
                    riskLevel === 'high' ? 'text-red-600' : 
                    riskLevel === 'medium' ? 'text-yellow-600' : 'text-green-600'
                  }`}>
                    {formatPercentage(advisor.attrition_score)}
                  </span>
                </td>
                <td className="table-cell">
                  <span className="text-gray-600">
                    {formatPercentage(advisor.avg_client_attrition || 0)}
                  </span>
                </td>
                <td className="table-cell">
                  <span className={`status-badge ${getAttritionRiskBadgeClass(advisor.attrition_score)}`}>
                    {riskLevel.charAt(0).toUpperCase() + riskLevel.slice(1)} Risk
                  </span>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}