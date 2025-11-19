'use client'

import { useState } from 'react'
import { Plus, Play, Trash2, CheckCircle, XCircle, Clock, FileText } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'
import { Database } from '@/types/database.types'
import Link from 'next/link'

type TestRun = Database['public']['Tables']['test_runs']['Row']
type TestCase = Database['public']['Tables']['test_cases']['Row']

interface TestRunsListProps {
  initialTestRuns: TestRun[]
  projectId: string
  testCases: TestCase[]
  onUpdate?: (testRuns: TestRun[]) => void
}

export default function TestRunsList({ initialTestRuns, projectId, testCases, onUpdate }: TestRunsListProps) {
  const [testRuns, setTestRuns] = useState<TestRun[]>(initialTestRuns)

  const updateTestRuns = (newTestRuns: TestRun[]) => {
    setTestRuns(newTestRuns)
    onUpdate?.(newTestRuns)
  }
  const [showModal, setShowModal] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [selectedTestCases, setSelectedTestCases] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 50

  // Pagination calculations
  const totalPages = Math.ceil(testRuns.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedTestRuns = testRuns.slice(startIndex, endIndex)

  const resetForm = () => {
    setName('')
    setDescription('')
    setSelectedTestCases(new Set())
  }

  const toggleTestCase = (testCaseId: string) => {
    const newSelected = new Set(selectedTestCases)
    if (newSelected.has(testCaseId)) {
      newSelected.delete(testCaseId)
    } else {
      newSelected.add(testCaseId)
    }
    setSelectedTestCases(newSelected)
  }

  const toggleAllTestCases = () => {
    if (selectedTestCases.size === testCases.length) {
      setSelectedTestCases(new Set())
    } else {
      setSelectedTestCases(new Set(testCases.map(tc => tc.id)))
    }
  }

  const handleCreateTestRun = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) return

      // Create the test run
      const { data, error } = await supabase
        .from('test_runs')
        .insert({
          project_id: projectId,
          name,
          description,
          created_by: user.id,
        })
        .select()
        .single()

      if (error) {
        console.error('Error creating test run:', error)
        return
      }

      if (data && selectedTestCases.size > 0) {
        // Create test results for selected test cases with 'skipped' status initially
        const testResults = Array.from(selectedTestCases).map(testCaseId => ({
          test_run_id: data.id,
          test_case_id: testCaseId,
          status: 'skipped' as const,
          comment: 'Not yet executed',
          executed_by: user.id,
        }))

        const { error: resultsError } = await supabase
          .from('test_results')
          .insert(testResults)

        if (resultsError) {
          console.error('Error creating test results:', resultsError)
        }
      }

      if (data) {
        updateTestRuns([data, ...testRuns])
        setShowModal(false)
        resetForm()
      }
    } catch (err) {
      console.error('Unexpected error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteTestRun = async (id: string) => {
    if (!confirm('Are you sure you want to delete this test run? All results will be deleted.')) {
      return
    }

    try {
      const supabase = createClient()
      const { error } = await supabase
        .from('test_runs')
        .delete()
        .eq('id', id)

      if (error) {
        console.error('Error deleting test run:', error)
      } else {
        updateTestRuns(testRuns.filter(tr => tr.id !== id))
      }
    } catch (err) {
      console.error('Unexpected error:', err)
    }
  }

  return (
    <div>
      <div className="mb-6">
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          <Plus className="w-4 h-4" />
          New Test Run
        </button>
      </div>

      {testRuns.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
          <Play className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No test runs yet</h3>
          <p className="text-gray-600 mb-4">Create a test run to start executing test cases</p>
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            <Plus className="w-4 h-4" />
            Create Test Run
          </button>
        </div>
      ) : (
        <>
          {/* Pagination info */}
          {testRuns.length > 0 && (
            <div className="mb-4 flex items-center justify-between text-sm text-gray-600">
              <div>
                Showing {startIndex + 1}-{Math.min(endIndex, testRuns.length)} of {testRuns.length} test runs
              </div>
              {totalPages > 1 && (
                <div className="text-gray-500">
                  Page {currentPage} of {totalPages}
                </div>
              )}
            </div>
          )}

          <div className="space-y-4">
            {paginatedTestRuns.map((testRun) => (
            <div
              key={testRun.id}
              className="bg-white rounded-lg border border-gray-200 p-6"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <Play className="w-5 h-5 text-green-600" />
                    <h3 className="text-lg font-semibold text-gray-900">{testRun.name}</h3>
                  </div>

                  {testRun.description && (
                    <p className="text-sm text-gray-600 mb-3">{testRun.description}</p>
                  )}

                  <div className="text-xs text-gray-500">
                    Created {new Date(testRun.created_at).toLocaleDateString('en-US')}
                  </div>
                </div>

                <div className="flex items-center gap-2 ml-4">
                  <Link
                    href={`/dashboard/projects/${projectId}/runs/${testRun.id}`}
                    className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition flex items-center gap-2"
                  >
                    <Play className="w-4 h-4" />
                    Execute
                  </Link>
                  <button
                    onClick={() => handleDeleteTestRun(testRun.id)}
                    className="p-2 text-gray-400 hover:text-red-600 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
          </div>

          {/* Pagination controls */}
          {totalPages > 1 && (
            <div className="mt-6 flex items-center justify-center gap-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                Previous
              </button>

              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => {
                  const showPage =
                    page === 1 ||
                    page === totalPages ||
                    (page >= currentPage - 1 && page <= currentPage + 1)

                  const showEllipsisBefore = page === currentPage - 2 && currentPage > 3
                  const showEllipsisAfter = page === currentPage + 2 && currentPage < totalPages - 2

                  if (showEllipsisBefore || showEllipsisAfter) {
                    return <span key={page} className="px-2 text-gray-400">...</span>
                  }

                  if (!showPage) return null

                  return (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`w-10 h-10 rounded-lg text-sm font-medium transition ${
                        currentPage === page
                          ? 'bg-blue-600 text-white'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      {page}
                    </button>
                  )
                })}
              </div>

              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">Create New Test Run</h2>
            <form onSubmit={handleCreateTestRun} className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                  Test Run Name *
                </label>
                <input
                  id="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Sprint 1 - Regression Tests"
                />
              </div>

              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Describe this test run..."
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Select Test Cases {selectedTestCases.size > 0 && `(${selectedTestCases.size} selected)`}
                  </label>
                  <button
                    type="button"
                    onClick={toggleAllTestCases}
                    className="text-sm text-blue-600 hover:text-blue-700"
                  >
                    {selectedTestCases.size === testCases.length ? 'Deselect All' : 'Select All'}
                  </button>
                </div>
                <div className="border border-gray-300 rounded-lg max-h-60 overflow-y-auto">
                  {testCases.length === 0 ? (
                    <div className="p-4 text-center text-gray-500 text-sm">
                      No active test cases available
                    </div>
                  ) : (
                    <div className="divide-y divide-gray-200">
                      {testCases.map((testCase) => (
                        <label
                          key={testCase.id}
                          className="flex items-start gap-3 p-3 hover:bg-gray-50 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={selectedTestCases.has(testCase.id)}
                            onChange={() => toggleTestCase(testCase.id)}
                            className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                          />
                          <div className="flex-1">
                            <div className="text-sm font-medium text-gray-900">{testCase.title}</div>
                            {testCase.description && (
                              <div className="text-xs text-gray-600 mt-1 line-clamp-1">{testCase.description}</div>
                            )}
                          </div>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Select which test cases to include in this test run. You can select all or specific test cases.
                </p>
              </div>

              <div className="flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false)
                    resetForm()
                  }}
                  className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition"
                >
                  {loading ? 'Creating...' : 'Create Test Run'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
