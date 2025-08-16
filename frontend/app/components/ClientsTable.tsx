'use client'

import { ClientSummary } from '../types'
import { formatCurrency, formatPercentage, getAttritionRiskBadgeClass, getAttritionRiskLevel } from '../lib/api'

interface ClientsTableProps {
  clients: ClientSummary[]
  showAdvisor?: boolean
  compact?: boolean
}

export default function ClientsTable({ clients, showAdvisor = false, compact = false }: ClientsTableProps) {
  if (!clients || clients.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No clients data available
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="table-header">Client</th>
            {showAdvisor && <th className="table-header">Advisor</th>}
            <th className="table-header">AUM</th>
            <th className="table-header">Accounts</th>
            <th className="table-header">Risk Score</th>
            <th className="table-header">Risk Level</th>
            {!compact && <th className="table-header">Type</th>}
            {!compact && <th className="table-header">Onboarded</th>}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {clients.map((client) => {
            const riskLevel = getAttritionRiskLevel(client.attrition_score)
            
            return (
              <tr key={client.client_id} className="hover:bg-gray-50 transition-colors">
                <td className="table-cell">
                  <div>
                    <div className="font-medium text-gray-900">{client.client_name}</div>
                    <div className="text-sm text-gray-500">{client.client_reference_number}</div>
                  </div>
                </td>
                {showAdvisor && (
                  <td className="table-cell">
                    <div className="text-sm text-gray-900">{client.advisor_name}</div>
                  </td>
                )}
                <td className="table-cell">
                  <div className="font-medium text-gray-900">
                    {formatCurrency(client.total_aum)}
                  </div>
                </td>
                <td className="table-cell">
                  <span className="text-gray-900">{client.account_count}</span>
                </td>
                <td className="table-cell">
                  <span className={`font-medium ${
                    riskLevel === 'high' ? 'text-red-600' : 
                    riskLevel === 'medium' ? 'text-yellow-600' : 'text-green-600'
                  }`}>
                    {formatPercentage(client.attrition_score)}
                  </span>
                </td>
                <td className="table-cell">
                  <span className={`status-badge ${getAttritionRiskBadgeClass(client.attrition_score)}`}>
                    {riskLevel.charAt(0).toUpperCase() + riskLevel.slice(1)} Risk
                  </span>
                </td>
                {!compact && (
                  <td className="table-cell">
                    <span className="text-gray-900">{client.client_type}</span>
                  </td>
                )}
                {!compact && (
                  <td className="table-cell">
                    <span className="text-gray-900">
                      {new Date(client.onboarding_date).toLocaleDateString()}
                    </span>
                  </td>
                )}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}