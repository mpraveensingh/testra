'use client'

import { useState, useEffect } from 'react'
import { FileText, Play, BarChart3, Bug } from 'lucide-react'
import TestCasesList from './TestCasesList'
import TestRunsList from './TestRunsList'
import TestResults from './TestResults'
import DefectsList from './DefectsList'
import ProjectStats from './ProjectStats'
import { createClient } from '@/utils/supabase/client'
import { Database } from '@/types/database.types'

type TestCase = Database['public']['Tables']['test_cases']['Row']
type TestRun = Database['public']['Tables']['test_runs']['Row']
type Folder = Database['public']['Tables']['folders']['Row']
type Defect = Database['public']['Tables']['defects']['Row']
type TestResult = { status: string; test_run_id: string }

interface ProjectTabsProps {
  testCases: TestCase[]
  testRuns: TestRun[]
  suites: Folder[]
  defects: Defect[]
  projectId: string
  initialResults: TestResult[]
}

export default function ProjectTabs({ testCases: initialTestCases, testRuns: initialTestRuns, suites: initialSuites, defects: initialDefects, projectId, initialResults }: ProjectTabsProps) {
  const [activeTab, setActiveTab] = useState<'cases' | 'runs' | 'results' | 'defects'>('cases')
  const [testCases, setTestCases] = useState<TestCase[]>(initialTestCases)
  const [testRuns, setTestRuns] = useState<TestRun[]>(initialTestRuns)
  const [suites, setSuites] = useState<Folder[]>(initialSuites)
  const [defects, setDefects] = useState<Defect[]>(initialDefects)
  const [allResults, setAllResults] = useState<TestResult[]>(initialResults)

  const handleTestCasesUpdate = (updatedTestCases: TestCase[]) => {
    setTestCases(updatedTestCases)
  }

  const handleTestRunsUpdate = (updatedTestRuns: TestRun[]) => {
    setTestRuns(updatedTestRuns)
    // Refresh results when test runs change
    refreshResults(updatedTestRuns)
  }

  const refreshResults = async (runs: TestRun[]) => {
    if (runs.length === 0) {
      setAllResults([])
      return
    }

    try {
      const supabase = createClient()
      const { data } = await supabase
        .from('test_results')
        .select('status, test_run_id')
        .in('test_run_id', runs.map(tr => tr.id))

      if (data) {
        setAllResults(data)
      }
    } catch (err) {
      console.error('Error refreshing results:', err)
    }
  }

  return (
    <div>
      <ProjectStats testCases={testCases} testRuns={testRuns} allResults={allResults} />

      <div className="border-b border-gray-200 mb-6">
        <nav className="flex gap-8">
          <button
            onClick={() => setActiveTab('cases')}
            className={`flex items-center gap-2 py-4 px-2 border-b-2 font-medium transition ${
              activeTab === 'cases'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
            }`}
          >
            <FileText className="w-5 h-5" />
            Test Cases
            <span className="ml-1 px-2 py-0.5 text-xs rounded-full bg-gray-100">
              {testCases.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('runs')}
            className={`flex items-center gap-2 py-4 px-2 border-b-2 font-medium transition ${
              activeTab === 'runs'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
            }`}
          >
            <Play className="w-5 h-5" />
            Test Runs
            <span className="ml-1 px-2 py-0.5 text-xs rounded-full bg-gray-100">
              {testRuns.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('results')}
            className={`flex items-center gap-2 py-4 px-2 border-b-2 font-medium transition ${
              activeTab === 'results'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
            }`}
          >
            <BarChart3 className="w-5 h-5" />
            Results & Reports
          </button>

          <button
            onClick={() => setActiveTab('defects')}
            className={`flex items-center gap-2 py-4 px-2 border-b-2 font-medium transition ${
              activeTab === 'defects'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
            }`}
          >
            <Bug className="w-5 h-5" />
            Defects
            <span className="ml-1 px-2 py-0.5 text-xs rounded-full bg-gray-100">
              {defects.length}
            </span>
          </button>
        </nav>
      </div>

      <div>
        {activeTab === 'cases' && (
          <TestCasesList
            initialTestCases={testCases}
            projectId={projectId}
            suites={suites}
            onUpdate={handleTestCasesUpdate}
          />
        )}

        {activeTab === 'runs' && (
          <TestRunsList
            initialTestRuns={testRuns}
            projectId={projectId}
            testCases={testCases}
            onUpdate={handleTestRunsUpdate}
          />
        )}

        {activeTab === 'results' && (
          <TestResults projectId={projectId} initialTestRuns={testRuns} />
        )}

        {activeTab === 'defects' && (
          <DefectsList
            initialDefects={defects}
            projectId={projectId}
            testCases={testCases}
            onUpdate={setDefects}
          />
        )}
      </div>
    </div>
  )
}
