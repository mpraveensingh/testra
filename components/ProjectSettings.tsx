'use client'

import { useState } from 'react'
import { FolderKanban, Users, Info } from 'lucide-react'
import TestSuitesList from './TestSuitesList'
import TeamManagementList from './TeamManagementList'
import { Database } from '@/types/database.types'

type Folder = Database['public']['Tables']['folders']['Row']

interface ProjectMember {
  id: string
  user_id: string
  role: 'owner' | 'admin' | 'editor' | 'viewer'
  created_at: string
  user_email?: string
  user_name?: string
}

interface ProjectSettingsProps {
  projectId: string
  projectName: string
  projectDescription: string
  initialSuites: Folder[]
  initialMembers: ProjectMember[]
  currentUserId: string
  currentUserRole: string
}

export default function ProjectSettings({
  projectId,
  projectName,
  projectDescription,
  initialSuites,
  initialMembers = [],
  currentUserId,
  currentUserRole,
}: ProjectSettingsProps) {
  const [activeTab, setActiveTab] = useState<'general' | 'suites' | 'team'>('general')
  const [suites, setSuites] = useState<Folder[]>(initialSuites)
  const [members, setMembers] = useState<ProjectMember[]>(initialMembers || [])

  return (
    <div>
      <div className="border-b border-gray-200 mb-6">
        <nav className="flex gap-8">
          <button
            onClick={() => setActiveTab('general')}
            className={`flex items-center gap-2 py-4 px-2 border-b-2 font-medium transition ${
              activeTab === 'general'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
            }`}
          >
            <Info className="w-5 h-5" />
            General
          </button>

          <button
            onClick={() => setActiveTab('suites')}
            className={`flex items-center gap-2 py-4 px-2 border-b-2 font-medium transition ${
              activeTab === 'suites'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
            }`}
          >
            <FolderKanban className="w-5 h-5" />
            Test Suites
            <span className="ml-1 px-2 py-0.5 text-xs rounded-full bg-gray-100">
              {suites.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('team')}
            className={`flex items-center gap-2 py-4 px-2 border-b-2 font-medium transition ${
              activeTab === 'team'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
            }`}
          >
            <Users className="w-5 h-5" />
            Team
            <span className="ml-1 px-2 py-0.5 text-xs rounded-full bg-gray-100">
              {members.length}
            </span>
          </button>
        </nav>
      </div>

      <div>
        {activeTab === 'general' && (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">General Settings</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Project Name
                </label>
                <div className="px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900">
                  {projectName}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <div className="px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900">
                  {projectDescription || 'No description'}
                </div>
              </div>
              <p className="text-sm text-gray-500 mt-4">
                Project editing will be available in a future update.
              </p>
            </div>
          </div>
        )}

        {activeTab === 'suites' && (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-2">Test Suites</h2>
            <p className="text-gray-600 mb-6">
              Organize your test cases into suites for better management and categorization.
            </p>
            <TestSuitesList
              initialSuites={suites}
              projectId={projectId}
              onUpdate={setSuites}
            />
          </div>
        )}

        {activeTab === 'team' && (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-2">Team Management</h2>
            <p className="text-gray-600 mb-6">
              Add or remove team members from this project and manage their roles.
            </p>
            <TeamManagementList
              initialMembers={members}
              projectId={projectId}
              currentUserId={currentUserId}
              currentUserRole={currentUserRole}
              onUpdate={setMembers}
            />
          </div>
        )}
      </div>
    </div>
  )
}
