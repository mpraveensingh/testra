'use client'

import { Database } from '@/types/database.types'

type TestCase = Database['public']['Tables']['test_cases']['Row']
type TestRun = Database['public']['Tables']['test_runs']['Row']
type TestResult = { status: string; test_run_id: string }

interface ProjectStatsProps {
  testCases: TestCase[]
  testRuns: TestRun[]
  allResults: TestResult[]
}

export default function ProjectStats({ testCases, testRuns, allResults }: ProjectStatsProps) {
  const testCasesCount = testCases.length
  const testRunsCount = testRuns.length

  // Calculate pass rate from most recent test run
  let passRate = '-'
  if (testRuns.length > 0 && allResults) {
    const latestRunId = testRuns[0].id
    const latestResults = allResults.filter(r => r.test_run_id === latestRunId)
    const passed = latestResults.filter(r => r.status === 'passed').length
    const total = latestResults.length
    if (total > 0) {
      passRate = Math.round((passed / total) * 100) + '%'
    }
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="text-sm font-medium text-gray-600 mb-2">Test Cases</div>
        <div className="text-3xl font-bold text-gray-900">{testCasesCount}</div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="text-sm font-medium text-gray-600 mb-2">Test Runs</div>
        <div className="text-3xl font-bold text-gray-900">{testRunsCount}</div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="text-sm font-medium text-gray-600 mb-2">Pass Rate</div>
        <div className="text-3xl font-bold text-gray-900">{passRate}</div>
      </div>
    </div>
  )
}
