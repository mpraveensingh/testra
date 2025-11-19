'use client'

import { useState, useEffect } from 'react'
import { BarChart3, TrendingUp, CheckCircle, XCircle, Ban, SkipForward, Download, AlertTriangle } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'
import { Database } from '@/types/database.types'
import Link from 'next/link'

type TestRun = Database['public']['Tables']['test_runs']['Row']
type TestResult = Database['public']['Tables']['test_results']['Row']
type TestCase = Database['public']['Tables']['test_cases']['Row']

interface TestResultsProps {
  projectId: string
  initialTestRuns: TestRun[]
}

interface RunStats {
  runId: string
  runName: string
  runDate: string
  total: number
  passed: number
  failed: number
  blocked: number
  skipped: number
  passRate: number
}

interface FailureAnalysis {
  testCaseId: string
  testCaseTitle: string
  failureCount: number
  totalRuns: number
  failureRate: number
}

export default function TestResults({ projectId, initialTestRuns }: TestResultsProps) {
  const [runStats, setRunStats] = useState<RunStats[]>([])
  const [failureAnalysis, setFailureAnalysis] = useState<FailureAnalysis[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchResults()
  }, [])

  const fetchResults = async () => {
    try {
      const supabase = createClient()

      const stats: RunStats[] = []

      for (const run of initialTestRuns) {
        const { data: results } = await supabase
          .from('test_results')
          .select('status')
          .eq('test_run_id', run.id)

        if (results) {
          const passed = results.filter(r => r.status === 'passed').length
          const failed = results.filter(r => r.status === 'failed').length
          const blocked = results.filter(r => r.status === 'blocked').length
          const skipped = results.filter(r => r.status === 'skipped').length
          const total = results.length

          stats.push({
            runId: run.id,
            runName: run.name,
            runDate: run.created_at,
            total,
            passed,
            failed,
            blocked,
            skipped,
            passRate: total > 0 ? Math.round((passed / total) * 100) : 0,
          })
        }
      }

      setRunStats(stats)

      // Fetch failure analysis
      const { data: allResults } = await supabase
        .from('test_results')
        .select('test_case_id, status, test_cases(title)')
        .in('test_run_id', initialTestRuns.map(r => r.id))

      if (allResults) {
        const failureMap = new Map<string, { title: string; failures: number; total: number }>()

        allResults.forEach((result: any) => {
          if (!result.test_case_id) return

          const existing = failureMap.get(result.test_case_id) || {
            title: result.test_cases?.title || 'Unknown',
            failures: 0,
            total: 0
          }

          existing.total++
          if (result.status === 'failed') {
            existing.failures++
          }

          failureMap.set(result.test_case_id, existing)
        })

        const analysis: FailureAnalysis[] = Array.from(failureMap.entries())
          .map(([testCaseId, data]) => ({
            testCaseId,
            testCaseTitle: data.title,
            failureCount: data.failures,
            totalRuns: data.total,
            failureRate: data.total > 0 ? Math.round((data.failures / data.total) * 100) : 0
          }))
          .filter(item => item.failureCount > 0)
          .sort((a, b) => b.failureCount - a.failureCount)
          .slice(0, 10)

        setFailureAnalysis(analysis)
      }
    } catch (err) {
      console.error('Error fetching results:', err)
    } finally {
      setLoading(false)
    }
  }

  const overallStats = runStats.reduce(
    (acc, run) => ({
      totalRuns: acc.totalRuns + 1,
      totalTests: acc.totalTests + run.total,
      totalPassed: acc.totalPassed + run.passed,
      totalFailed: acc.totalFailed + run.failed,
      totalBlocked: acc.totalBlocked + run.blocked,
      totalSkipped: acc.totalSkipped + run.skipped,
    }),
    { totalRuns: 0, totalTests: 0, totalPassed: 0, totalFailed: 0, totalBlocked: 0, totalSkipped: 0 }
  )

  const overallPassRate = overallStats.totalTests > 0
    ? Math.round((overallStats.totalPassed / overallStats.totalTests) * 100)
    : 0

  // Calculate pass rate trend (last 5 runs)
  const recentRuns = runStats.slice(0, 5).reverse()
  const trendData = recentRuns.map(run => ({
    name: run.runName,
    passRate: run.passRate,
    date: new Date(run.runDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }))

  const exportToCSV = () => {
    const headers = ['Run Name', 'Date', 'Total', 'Passed', 'Failed', 'Blocked', 'Skipped', 'Pass Rate']
    const rows = runStats.map(run => [
      run.runName,
      new Date(run.runDate).toLocaleDateString('en-US'),
      run.total,
      run.passed,
      run.failed,
      run.blocked,
      run.skipped,
      `${run.passRate}%`
    ])

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `test_results_${new Date().toISOString().split('T')[0]}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-600">Loading results...</div>
      </div>
    )
  }

  if (runStats.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
        <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No test results yet</h3>
        <p className="text-gray-600">Execute test runs to see results and analytics here</p>
      </div>
    )
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Results & Analytics</h2>
        <button
          onClick={exportToCSV}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          <Download className="w-4 h-4" />
          Export to CSV
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mb-8">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="text-sm font-medium text-gray-600 mb-1">Total Runs</div>
          <div className="text-2xl font-bold text-gray-900">{overallStats.totalRuns}</div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="text-sm font-medium text-gray-600 mb-1">Tests Executed</div>
          <div className="text-2xl font-bold text-gray-900">{overallStats.totalTests}</div>
        </div>

        <div className="bg-white rounded-lg border border-green-200 p-4 bg-green-50">
          <div className="text-sm font-medium text-green-600 mb-1">Passed</div>
          <div className="text-2xl font-bold text-green-600">{overallStats.totalPassed}</div>
        </div>

        <div className="bg-white rounded-lg border border-red-200 p-4 bg-red-50">
          <div className="text-sm font-medium text-red-600 mb-1">Failed</div>
          <div className="text-2xl font-bold text-red-600">{overallStats.totalFailed}</div>
        </div>

        <div className="bg-white rounded-lg border border-orange-200 p-4 bg-orange-50">
          <div className="text-sm font-medium text-orange-600 mb-1">Blocked</div>
          <div className="text-2xl font-bold text-orange-600">{overallStats.totalBlocked}</div>
        </div>

        <div className="bg-white rounded-lg border border-blue-200 p-4 bg-blue-50">
          <div className="text-sm font-medium text-blue-600 mb-1">Pass Rate</div>
          <div className="text-2xl font-bold text-blue-600">{overallPassRate}%</div>
        </div>
      </div>

      {trendData.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Pass Rate Trend
          </h3>
          <div className="space-y-3">
            {trendData.map((data, index) => (
              <div key={index}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-700">
                    {data.date} - {data.name.length > 30 ? data.name.substring(0, 30) + '...' : data.name}
                  </span>
                  <span className="text-sm font-bold text-blue-600">{data.passRate}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      data.passRate >= 80
                        ? 'bg-green-500'
                        : data.passRate >= 60
                        ? 'bg-yellow-500'
                        : 'bg-red-500'
                    }`}
                    style={{ width: `${data.passRate}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {failureAnalysis.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            Most Failed Tests
          </h3>
          <div className="space-y-3">
            {failureAnalysis.map((item, index) => (
              <div key={item.testCaseId} className="flex items-center justify-between p-3 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center gap-3 flex-1">
                  <div className="flex items-center justify-center w-8 h-8 bg-red-100 text-red-700 font-bold rounded-full text-sm">
                    #{index + 1}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900">{item.testCaseTitle}</h4>
                    <p className="text-sm text-gray-600">
                      Failed {item.failureCount} out of {item.totalRuns} runs
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-2xl font-bold text-red-600">{item.failureRate}%</div>
                    <div className="text-xs text-gray-600">Failure Rate</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5" />
          Test Run History
        </h3>

        <div className="space-y-4">
          {runStats.map((run) => (
            <div key={run.runId} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900 mb-1">{run.runName}</h4>
                  <p className="text-sm text-gray-600">
                    {new Date(run.runDate).toLocaleString('en-US')}
                  </p>
                </div>
                <Link
                  href={`/dashboard/projects/${projectId}/runs/${run.runId}`}
                  className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition"
                >
                  View Details
                </Link>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-6 gap-3 mb-3">
                <div className="text-center">
                  <div className="text-xs text-gray-600 mb-1">Total</div>
                  <div className="text-lg font-bold text-gray-900">{run.total}</div>
                </div>

                <div className="text-center">
                  <div className="text-xs text-green-600 mb-1 flex items-center justify-center gap-1">
                    <CheckCircle className="w-3 h-3" />
                    Passed
                  </div>
                  <div className="text-lg font-bold text-green-600">{run.passed}</div>
                </div>

                <div className="text-center">
                  <div className="text-xs text-red-600 mb-1 flex items-center justify-center gap-1">
                    <XCircle className="w-3 h-3" />
                    Failed
                  </div>
                  <div className="text-lg font-bold text-red-600">{run.failed}</div>
                </div>

                <div className="text-center">
                  <div className="text-xs text-orange-600 mb-1 flex items-center justify-center gap-1">
                    <Ban className="w-3 h-3" />
                    Blocked
                  </div>
                  <div className="text-lg font-bold text-orange-600">{run.blocked}</div>
                </div>

                <div className="text-center">
                  <div className="text-xs text-gray-600 mb-1 flex items-center justify-center gap-1">
                    <SkipForward className="w-3 h-3" />
                    Skipped
                  </div>
                  <div className="text-lg font-bold text-gray-600">{run.skipped}</div>
                </div>

                <div className="text-center">
                  <div className="text-xs text-blue-600 mb-1">Pass Rate</div>
                  <div className="text-lg font-bold text-blue-600">{run.passRate}%</div>
                </div>
              </div>

              <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                <div className="flex h-full">
                  {run.passed > 0 && (
                    <div
                      className="bg-green-500"
                      style={{ width: `${(run.passed / run.total) * 100}%` }}
                    />
                  )}
                  {run.failed > 0 && (
                    <div
                      className="bg-red-500"
                      style={{ width: `${(run.failed / run.total) * 100}%` }}
                    />
                  )}
                  {run.blocked > 0 && (
                    <div
                      className="bg-orange-500"
                      style={{ width: `${(run.blocked / run.total) * 100}%` }}
                    />
                  )}
                  {run.skipped > 0 && (
                    <div
                      className="bg-gray-400"
                      style={{ width: `${(run.skipped / run.total) * 100}%` }}
                    />
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
