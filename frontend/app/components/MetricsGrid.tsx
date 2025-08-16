'use client'

import { DashboardMetrics } from '../types'
import { formatCurrency, formatNumber, formatPercentage } from '../lib/api'
import { 
  UserGroupIcon, 
  CurrencyDollarIcon, 
  ExclamationTriangleIcon,
  ChartBarIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  BuildingOfficeIcon,
  ShieldExclamationIcon
} from '@heroicons/react/24/outline'

interface MetricsGridProps {
  metrics: DashboardMetrics
}

export default function MetricsGrid({ metrics }: MetricsGridProps) {
  const metricCards = [
    {
      title: 'Total AUM',
      value: formatCurrency(metrics.total_aum),
      change: '+2.4%',
      changeType: 'increase' as const,
      icon: CurrencyDollarIcon,
      gradient: 'from-emerald-500 to-teal-600',
      iconBg: 'bg-emerald-100',
      iconColor: 'text-emerald-600',
    },
    {
      title: 'Total Clients',
      value: formatNumber(metrics.total_clients),
      change: '+12',
      changeType: 'increase' as const,
      icon: UserGroupIcon,
      gradient: 'from-blue-500 to-indigo-600',
      iconBg: 'bg-blue-100',
      iconColor: 'text-blue-600',
    },
    {
      title: 'Active Advisors',
      value: formatNumber(metrics.total_advisors),
      change: '+1',
      changeType: 'increase' as const,
      icon: BuildingOfficeIcon,
      gradient: 'from-purple-500 to-violet-600',
      iconBg: 'bg-purple-100',
      iconColor: 'text-purple-600',
    },
    {
      title: 'High Risk Clients',
      value: formatNumber(metrics.high_risk_clients),
      subtitle: `${formatPercentage(metrics.high_risk_clients / metrics.total_clients)} of total`,
      change: '-3',
      changeType: 'decrease' as const,
      icon: ShieldExclamationIcon,
      gradient: 'from-orange-500 to-red-600',
      iconBg: 'bg-orange-100',
      iconColor: 'text-orange-600',
    },
    {
      title: 'Client Attrition',
      value: formatPercentage(metrics.avg_client_attrition),
      change: '-0.8%',
      changeType: 'decrease' as const,
      icon: ArrowTrendingDownIcon,
      gradient: 'from-amber-500 to-orange-600',
      iconBg: 'bg-amber-100',
      iconColor: 'text-amber-600',
    },
    {
      title: 'Advisor Attrition',
      value: formatPercentage(metrics.avg_advisor_attrition),
      change: '-1.2%',
      changeType: 'decrease' as const,
      icon: ChartBarIcon,
      gradient: 'from-rose-500 to-pink-600',
      iconBg: 'bg-rose-100',
      iconColor: 'text-rose-600',
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
      {metricCards.map((metric, index) => (
        <div key={index} className="group relative bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100">
          {/* Gradient Background */}
          <div className={`absolute inset-0 bg-gradient-to-br ${metric.gradient} opacity-5 group-hover:opacity-10 transition-opacity duration-300`} />
          
          <div className="relative p-6">
            {/* Header with Icon */}
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl ${metric.iconBg} group-hover:scale-110 transition-transform duration-300`}>
                <metric.icon className={`w-6 h-6 ${metric.iconColor}`} />
              </div>
              {metric.change && (
                <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${
                  metric.changeType === 'increase' 
                    ? 'bg-emerald-100 text-emerald-700' 
                    : 'bg-red-100 text-red-700'
                }`}>
                  {metric.changeType === 'increase' ? (
                    <ArrowTrendingUpIcon className="w-3 h-3" />
                  ) : (
                    <ArrowTrendingDownIcon className="w-3 h-3" />
                  )}
                  <span>{metric.change}</span>
                </div>
              )}
            </div>

            {/* Metric Content */}
            <div>
              <p className="text-sm font-medium text-gray-600 uppercase tracking-wider mb-1">
                {metric.title}
              </p>
              <p className="text-3xl font-bold text-gray-900 mb-1">
                {metric.value}
              </p>
              {metric.subtitle && (
                <p className="text-sm text-gray-500">{metric.subtitle}</p>
              )}
            </div>

            {/* Bottom accent line */}
            <div className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${metric.gradient} transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left`} />
          </div>
        </div>
      ))}
    </div>
  )
}