'use client'

import { useState } from 'react'
import { 
  MagnifyingGlassIcon, 
  BellIcon, 
  Cog6ToothIcon,
  ChevronDownIcon,
  CalendarDaysIcon,
  ArrowTrendingUpIcon
} from '@heroicons/react/24/outline'

export default function DashboardHeader() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedPeriod, setSelectedPeriod] = useState('Last 30 Days')

  return (
    <header className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border-b border-slate-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo and Title */}
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-xl">
                <ArrowTrendingUpIcon className="w-7 h-7 text-white" />
              </div>
            </div>
            <div className="ml-4">
              <h1 className="text-2xl font-bold text-white tracking-tight">RetainX</h1>
              <p className="text-sm text-slate-300 font-medium">Client Retention Analytics</p>
            </div>
          </div>

          {/* Center Navigation */}
          <nav className="hidden lg:flex items-center space-x-8">
            <a href="#overview" className="text-white font-medium border-b-2 border-blue-400 pb-6 transition-colors">
              Overview
            </a>
            <a href="#clients" className="text-slate-300 hover:text-white font-medium pb-6 transition-colors">
              Clients
            </a>
            <a href="#advisors" className="text-slate-300 hover:text-white font-medium pb-6 transition-colors">
              Advisors
            </a>
            <a href="#analytics" className="text-slate-300 hover:text-white font-medium pb-6 transition-colors">
              Analytics
            </a>
          </nav>

          {/* Right Side Actions */}
          <div className="flex items-center space-x-4">
            {/* Time Period Selector */}
            <div className="relative hidden md:block">
              <button className="flex items-center space-x-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg border border-slate-600 text-slate-200 transition-colors">
                <CalendarDaysIcon className="w-4 h-4" />
                <span className="text-sm font-medium">{selectedPeriod}</span>
                <ChevronDownIcon className="w-4 h-4" />
              </button>
            </div>

            {/* Search */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <MagnifyingGlassIcon className="h-5 w-5 text-slate-400" />
              </div>
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="block w-64 pl-10 pr-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
              />
            </div>

            {/* Notifications */}
            <div className="relative">
              <button className="p-2 text-slate-300 hover:text-white hover:bg-slate-700 rounded-lg transition-colors relative">
                <BellIcon className="h-6 w-6" />
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></span>
              </button>
            </div>

            {/* Settings */}
            <button className="p-2 text-slate-300 hover:text-white hover:bg-slate-700 rounded-lg transition-colors">
              <Cog6ToothIcon className="h-6 w-6" />
            </button>

            {/* User Profile */}
            <div className="flex items-center space-x-3">
              <div className="hidden md:block text-right">
                <p className="text-sm font-medium text-white">John Doe</p>
                <p className="text-xs text-slate-400">Portfolio Manager</p>
              </div>
              <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-sm">JD</span>
              </div>
              <ChevronDownIcon className="w-4 h-4 text-slate-400 hidden md:block" />
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}