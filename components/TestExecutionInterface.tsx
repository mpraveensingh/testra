'use client'

import { useState } from 'react'
import { CheckCircle, XCircle, Ban, SkipForward, FileText, ChevronDown, ChevronUp } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'
import { Database } from '@/types/database.types'

type TestCase = Database['public']['Tables']['test_cases']['Row']
type TestResult = Database['public']['Tables']['test_results']['Row']

interface TestExecutionInterfaceProps {
  testCases: TestCase[]
  testRunId: string
  existingResults: TestResult[]
}

export default function TestExecutionInterface({
  testCases,
  testRunId,
  existingResults,
}: TestExecutionInterfaceProps) {
  const [results, setResults] = useState<Map<string, TestResult>>(
    new Map(existingResults.map(r => [r.test_case_id, r]))
  )
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [comments, setComments] = useState<Map<string, string>>(
    new Map(existingResults.map(r => [r.test_case_id, r.comment || '']))
  )

  // Filter test cases to only show those that are part of this run
  const runTestCases = existingResults.length > 0
    ? testCases.filter(tc => existingResults.some(r => r.test_case_id === tc.id))
    : testCases // If no results yet, show all active test cases

  const handleStatusChange = async (
    testCaseId: string,
    status: 'passed' | 'failed' | 'blocked' | 'skipped'
  ) => {
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) return

      const comment = comments.get(testCaseId) || ''
      const existingResult = results.get(testCaseId)

      if (existingResult) {
        // Update existing result
        const { data, error } = await supabase
          .from('test_results')
          .update({
            status,
            comment,
            executed_at: new Date().toISOString(),
          })
          .eq('id', existingResult.id)
          .select()
          .single()

        if (error) {
          console.error('Error updating result:', error)
        } else if (data) {
          setResults(new Map(results.set(testCaseId, data)))
        }
      } else {
        // Create new result
        const { data, error } = await supabase
          .from('test_results')
          .insert({
            test_run_id: testRunId,
            test_case_id: testCaseId,
            status,
            comment,
            executed_by: user.id,
          })
          .select()
          .single()

        if (error) {
          console.error('Error creating result:', error)
        } else if (data) {
          setResults(new Map(results.set(testCaseId, data)))
        }
      }
    } catch (err) {
      console.error('Unexpected error:', err)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'passed': return 'bg-green-100 text-green-800 border-green-300'
      case 'failed': return 'bg-red-100 text-red-800 border-red-300'
      case 'blocked': return 'bg-orange-100 text-orange-800 border-orange-300'
      case 'skipped': return 'bg-gray-100 text-gray-800 border-gray-300'
      default: return 'bg-white text-gray-800 border-gray-200'
    }
  }

  const getStats = () => {
    let passed = 0, failed = 0, blocked = 0, skipped = 0, untested = 0

    runTestCases.forEach(tc => {
      const result = results.get(tc.id)
      if (!result) {
        untested++
      } else {
        switch (result.status) {
          case 'passed': passed++; break
          case 'failed': failed++; break
          case 'blocked': blocked++; break
          case 'skipped': skipped++; break
        }
      }
    })

    return { passed, failed, blocked, skipped, untested }
  }

  const stats = getStats()
  const total = runTestCases.length
  const passRate = total > 0 ? Math.round((stats.passed / total) * 100) : 0

  return (
    <div>
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mb-8">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="text-sm font-medium text-gray-600 mb-1">Total</div>
          <div className="text-2xl font-bold text-gray-900">{total}</div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="text-sm font-medium text-green-600 mb-1">Passed</div>
          <div className="text-2xl font-bold text-green-600">{stats.passed}</div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="text-sm font-medium text-red-600 mb-1">Failed</div>
          <div className="text-2xl font-bold text-red-600">{stats.failed}</div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="text-sm font-medium text-orange-600 mb-1">Blocked</div>
          <div className="text-2xl font-bold text-orange-600">{stats.blocked}</div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="text-sm font-medium text-gray-600 mb-1">Skipped</div>
          <div className="text-2xl font-bold text-gray-600">{stats.skipped}</div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="text-sm font-medium text-blue-600 mb-1">Pass Rate</div>
          <div className="text-2xl font-bold text-blue-600">{passRate}%</div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Test Cases</h2>

        {runTestCases.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No test cases selected for this run</p>
          </div>
        ) : (
          <div className="space-y-4">
            {runTestCases.map((testCase) => {
              const result = results.get(testCase.id)
              const isExpanded = expandedId === testCase.id

              return (
                <div
                  key={testCase.id}
                  className={`border-2 rounded-lg overflow-hidden transition ${
                    result ? getStatusColor(result.status) : 'border-gray-200'
                  }`}
                >
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          {testCase.test_case_id && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-200">
                              {testCase.test_case_id}
                            </span>
                          )}
                          <h3 className="font-semibold text-gray-900">{testCase.title}</h3>
                        </div>
                        {testCase.description && (
                          <p className="text-sm text-gray-600">{testCase.description}</p>
                        )}
                      </div>
                      <button
                        onClick={() => setExpandedId(isExpanded ? null : testCase.id)}
                        className="ml-4 p-2 text-gray-400 hover:text-gray-600 transition"
                      >
                        {isExpanded ? (
                          <ChevronUp className="w-5 h-5" />
                        ) : (
                          <ChevronDown className="w-5 h-5" />
                        )}
                      </button>
                    </div>

                    {isExpanded && (
                      <div className="mb-4 pb-4 border-b border-gray-200 space-y-3">
                        {testCase.steps && (
                          <div>
                            <h4 className="text-sm font-semibold text-gray-700 mb-1">Steps:</h4>
                            <p className="text-sm text-gray-600 whitespace-pre-wrap">{testCase.steps}</p>
                          </div>
                        )}
                        {testCase.expected_result && (
                          <div>
                            <h4 className="text-sm font-semibold text-gray-700 mb-1">Expected Result:</h4>
                            <p className="text-sm text-gray-600 whitespace-pre-wrap">{testCase.expected_result}</p>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="space-y-3">
                      <div className="flex gap-2 flex-wrap">
                        <button
                          onClick={() => handleStatusChange(testCase.id, 'passed')}
                          className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 transition ${
                            result?.status === 'passed'
                              ? 'bg-green-500 text-white border-green-600'
                              : 'bg-white text-green-600 border-green-300 hover:bg-green-50'
                          }`}
                        >
                          <CheckCircle className="w-4 h-4" />
                          Pass
                        </button>

                        <button
                          onClick={() => handleStatusChange(testCase.id, 'failed')}
                          className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 transition ${
                            result?.status === 'failed'
                              ? 'bg-red-500 text-white border-red-600'
                              : 'bg-white text-red-600 border-red-300 hover:bg-red-50'
                          }`}
                        >
                          <XCircle className="w-4 h-4" />
                          Fail
                        </button>

                        <button
                          onClick={() => handleStatusChange(testCase.id, 'blocked')}
                          className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 transition ${
                            result?.status === 'blocked'
                              ? 'bg-orange-500 text-white border-orange-600'
                              : 'bg-white text-orange-600 border-orange-300 hover:bg-orange-50'
                          }`}
                        >
                          <Ban className="w-4 h-4" />
                          Blocked
                        </button>

                        <button
                          onClick={() => handleStatusChange(testCase.id, 'skipped')}
                          className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 transition ${
                            result?.status === 'skipped'
                              ? 'bg-gray-500 text-white border-gray-600'
                              : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                          }`}
                        >
                          <SkipForward className="w-4 h-4" />
                          Skip
                        </button>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Comment / Notes
                        </label>
                        <textarea
                          value={comments.get(testCase.id) || ''}
                          onChange={(e) => {
                            const newComments = new Map(comments)
                            newComments.set(testCase.id, e.target.value)
                            setComments(newComments)
                          }}
                          rows={2}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                          placeholder="Add any notes or comments about this test execution..."
                        />
                      </div>

                      {result && (
                        <div className="text-xs text-gray-500">
                          Last executed: {new Date(result.executed_at).toLocaleString('en-US')}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
