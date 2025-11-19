'use client'

import { useState } from 'react'
import { Plus, FileText, Trash2, Edit, ChevronDown, ChevronUp, Search, Filter, Copy } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'
import { Database } from '@/types/database.types'
import ImportExport from './ImportExport'

type TestCase = Database['public']['Tables']['test_cases']['Row']
type Folder = Database['public']['Tables']['folders']['Row']

interface TestCasesListProps {
  initialTestCases: TestCase[]
  projectId: string
  suites: Folder[]
  onUpdate?: (testCases: TestCase[]) => void
}

export default function TestCasesList({ initialTestCases, projectId, suites, onUpdate }: TestCasesListProps) {
  const [testCases, setTestCases] = useState<TestCase[]>(initialTestCases)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterSuite, setFilterSuite] = useState<string>('all')
  const [filterPriority, setFilterPriority] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [showFilters, setShowFilters] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 50
  const [selectedTestCases, setSelectedTestCases] = useState<Set<string>>(new Set())
  const [showBulkActions, setShowBulkActions] = useState(false)

  const updateTestCases = (newTestCases: TestCase[]) => {
    setTestCases(newTestCases)
    onUpdate?.(newTestCases)
  }
  const [showModal, setShowModal] = useState(false)
  const [editingTestCase, setEditingTestCase] = useState<TestCase | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [steps, setSteps] = useState('')
  const [expectedResult, setExpectedResult] = useState('')
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'critical'>('medium')
  const [status, setStatus] = useState<'draft' | 'active' | 'deprecated'>('active')
  const [folderId, setFolderId] = useState<string | null>(null)
  // Extended fields
  const [preconditions, setPreconditions] = useState('')
  const [postconditions, setPostconditions] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState('')
  const [severity, setSeverity] = useState<'low' | 'medium' | 'high' | 'critical' | ''>('')
  const [type, setType] = useState('')
  const [behavior, setBehavior] = useState<'positive' | 'negative' | 'destructive' | ''>('')
  const [automation, setAutomation] = useState<'manual' | 'automated' | 'to_be_automated'>('manual')
  const [isFlaky, setIsFlaky] = useState(false)
  const [layer, setLayer] = useState<'e2e' | 'integration' | 'unit' | 'api' | ''>('')
  const [loading, setLoading] = useState(false)

  const filteredTestCases = testCases.filter(tc => {
    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      const matchesSearch =
        tc.title.toLowerCase().includes(query) ||
        tc.description?.toLowerCase().includes(query) ||
        tc.steps?.toLowerCase().includes(query) ||
        tc.expected_result?.toLowerCase().includes(query)
      if (!matchesSearch) return false
    }

    // Suite filter
    if (filterSuite !== 'all') {
      if (filterSuite === 'none' && tc.folder_id) return false
      if (filterSuite !== 'none' && tc.folder_id !== filterSuite) return false
    }

    // Priority filter
    if (filterPriority !== 'all' && tc.priority !== filterPriority) return false

    // Status filter
    if (filterStatus !== 'all' && tc.status !== filterStatus) return false

    return true
  })

  // Pagination calculations
  const totalPages = Math.ceil(filteredTestCases.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedTestCases = filteredTestCases.slice(startIndex, endIndex)

  // Reset to page 1 when filters change
  const resetToFirstPage = () => {
    if (currentPage !== 1) {
      setCurrentPage(1)
    }
  }

  const resetForm = () => {
    setTitle('')
    setDescription('')
    setSteps('')
    setExpectedResult('')
    setPriority('medium')
    setStatus('active')
    setFolderId(null)
    // Reset extended fields
    setPreconditions('')
    setPostconditions('')
    setTags([])
    setTagInput('')
    setSeverity('')
    setType('')
    setBehavior('')
    setAutomation('manual')
    setIsFlaky(false)
    setLayer('')
    setEditingTestCase(null)
  }

  const openCreateModal = () => {
    resetForm()
    setShowModal(true)
  }

  const openEditModal = (testCase: TestCase) => {
    setEditingTestCase(testCase)
    setTitle(testCase.title)
    setDescription(testCase.description || '')
    setSteps(testCase.steps || '')
    setExpectedResult(testCase.expected_result || '')
    setPriority(testCase.priority as any || 'medium')
    setStatus(testCase.status as any || 'active')
    setFolderId(testCase.folder_id)
    // Set extended fields
    setPreconditions(testCase.preconditions || '')
    setPostconditions(testCase.postconditions || '')
    setTags(testCase.tags || [])
    setSeverity(testCase.severity as any || '')
    setType(testCase.type || '')
    setBehavior(testCase.behavior as any || '')
    setAutomation(testCase.automation || 'manual')
    setIsFlaky(testCase.is_flaky || false)
    setLayer(testCase.layer as any || '')
    setShowModal(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const supabase = createClient()

      const testCaseData = {
        title,
        description,
        steps,
        expected_result: expectedResult,
        priority,
        status,
        folder_id: folderId,
        // Extended fields
        preconditions: preconditions || null,
        postconditions: postconditions || null,
        tags: tags.length > 0 ? tags : null,
        severity: severity || null,
        type: type || null,
        behavior: behavior || null,
        automation,
        is_flaky: isFlaky,
        layer: layer || null,
      }

      if (editingTestCase) {
        // Update existing test case
        const { data, error } = await supabase
          .from('test_cases')
          .update(testCaseData)
          .eq('id', editingTestCase.id)
          .select()
          .single()

        if (error) {
          console.error('Error updating test case:', error)
        } else if (data) {
          updateTestCases(testCases.map(tc => tc.id === data.id ? data : tc))
          setShowModal(false)
          resetForm()
        }
      } else {
        // Create new test case
        const { data, error } = await supabase
          .from('test_cases')
          .insert({
            project_id: projectId,
            ...testCaseData,
          })
          .select()
          .single()

        if (error) {
          console.error('Error creating test case:', error)
        } else if (data) {
          updateTestCases([data, ...testCases])
          setShowModal(false)
          resetForm()
        }
      }
    } catch (err) {
      console.error('Unexpected error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this test case?')) {
      return
    }

    try {
      const supabase = createClient()
      const { error } = await supabase
        .from('test_cases')
        .delete()
        .eq('id', id)

      if (error) {
        console.error('Error deleting test case:', error)
      } else {
        updateTestCases(testCases.filter(tc => tc.id !== id))
      }
    } catch (err) {
      console.error('Unexpected error:', err)
    }
  }

  const handleClone = async (testCase: TestCase) => {
    try {
      const supabase = createClient()

      const { data, error } = await supabase
        .from('test_cases')
        .insert({
          project_id: projectId,
          title: `Copy of ${testCase.title}`,
          description: testCase.description,
          steps: testCase.steps,
          expected_result: testCase.expected_result,
          priority: testCase.priority,
          status: testCase.status,
          folder_id: testCase.folder_id,
          // Extended fields
          preconditions: testCase.preconditions,
          postconditions: testCase.postconditions,
          tags: testCase.tags,
          severity: testCase.severity,
          type: testCase.type,
          behavior: testCase.behavior,
          automation: testCase.automation,
          is_flaky: testCase.is_flaky,
          layer: testCase.layer,
        })
        .select()
        .single()

      if (error) {
        console.error('Error cloning test case:', error)
        alert('Failed to clone test case')
      } else if (data) {
        updateTestCases([data, ...testCases])
        // Optionally open the cloned test case for editing
        openEditModal(data)
      }
    } catch (err) {
      console.error('Unexpected error:', err)
      alert('An unexpected error occurred')
    }
  }

  // Bulk selection handlers
  const toggleSelectTestCase = (id: string) => {
    const newSelected = new Set(selectedTestCases)
    if (newSelected.has(id)) {
      newSelected.delete(id)
    } else {
      newSelected.add(id)
    }
    setSelectedTestCases(newSelected)
  }

  const toggleSelectAll = () => {
    if (selectedTestCases.size === paginatedTestCases.length) {
      setSelectedTestCases(new Set())
    } else {
      setSelectedTestCases(new Set(paginatedTestCases.map(tc => tc.id)))
    }
  }

  // Bulk operations
  const handleBulkDelete = async () => {
    if (selectedTestCases.size === 0) return

    if (!confirm(`Are you sure you want to delete ${selectedTestCases.size} test case(s)?`)) {
      return
    }

    try {
      const supabase = createClient()
      const idsToDelete = Array.from(selectedTestCases)

      const { error } = await supabase
        .from('test_cases')
        .delete()
        .in('id', idsToDelete)

      if (error) {
        console.error('Error deleting test cases:', error)
        alert('Failed to delete some test cases')
      } else {
        updateTestCases(testCases.filter(tc => !selectedTestCases.has(tc.id)))
        setSelectedTestCases(new Set())
        setShowBulkActions(false)
      }
    } catch (err) {
      console.error('Unexpected error:', err)
      alert('An unexpected error occurred')
    }
  }

  const handleBulkUpdate = async (field: 'priority' | 'status' | 'folder_id', value: string) => {
    if (selectedTestCases.size === 0) return

    try {
      const supabase = createClient()
      const idsToUpdate = Array.from(selectedTestCases)

      const updateData: any = {}
      updateData[field] = value === 'null' ? null : value

      const { error } = await supabase
        .from('test_cases')
        .update(updateData)
        .in('id', idsToUpdate)

      if (error) {
        console.error('Error updating test cases:', error)
        alert('Failed to update test cases')
      } else {
        // Refresh the test cases
        const { data } = await supabase
          .from('test_cases')
          .select('*')
          .eq('project_id', projectId)
          .order('created_at', { ascending: false })

        if (data) {
          updateTestCases(data)
        }
        setSelectedTestCases(new Set())
        setShowBulkActions(false)
      }
    } catch (err) {
      console.error('Unexpected error:', err)
      alert('An unexpected error occurred')
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800'
      case 'high': return 'bg-orange-100 text-orange-800'
      case 'medium': return 'bg-yellow-100 text-yellow-800'
      case 'low': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800'
      case 'draft': return 'bg-gray-100 text-gray-800'
      case 'deprecated': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div>
      <div className="mb-6 space-y-4">
        {/* Bulk Actions Bar */}
        {selectedTestCases.size > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-blue-900">
                {selectedTestCases.size} selected
              </span>
              <button
                onClick={handleBulkDelete}
                className="px-3 py-1.5 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 transition"
              >
                Delete Selected
              </button>
              <button
                onClick={() => setShowBulkActions(!showBulkActions)}
                className="px-3 py-1.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition"
              >
                {showBulkActions ? 'Hide' : 'Show'} Bulk Edit
              </button>
              <button
                onClick={() => setSelectedTestCases(new Set())}
                className="px-3 py-1.5 bg-gray-200 text-gray-700 text-sm rounded-lg hover:bg-gray-300 transition"
              >
                Clear Selection
              </button>
            </div>

            {showBulkActions && (
              <div className="mt-3 grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Change Priority</label>
                  <select
                    onChange={(e) => {
                      if (e.target.value) handleBulkUpdate('priority', e.target.value)
                      e.target.value = ''
                    }}
                    className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-lg"
                  >
                    <option value="">Select...</option>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Change Status</label>
                  <select
                    onChange={(e) => {
                      if (e.target.value) handleBulkUpdate('status', e.target.value)
                      e.target.value = ''
                    }}
                    className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-lg"
                  >
                    <option value="">Select...</option>
                    <option value="draft">Draft</option>
                    <option value="active">Active</option>
                    <option value="deprecated">Deprecated</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Move to Suite</label>
                  <select
                    onChange={(e) => {
                      if (e.target.value) handleBulkUpdate('folder_id', e.target.value)
                      e.target.value = ''
                    }}
                    className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-lg"
                  >
                    <option value="">Select...</option>
                    <option value="null">No Suite</option>
                    {suites.map((suite) => (
                      <option key={suite.id} value={suite.id}>
                        {suite.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="flex items-center gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search test cases..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                resetToFirstPage()
              }}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2 border rounded-lg transition ${
              showFilters || filterSuite !== 'all' || filterPriority !== 'all' || filterStatus !== 'all'
                ? 'bg-blue-50 border-blue-300 text-blue-700'
                : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Filter className="w-4 h-4" />
            Filters
          </button>
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            <Plus className="w-4 h-4" />
            New Test Case
          </button>
          <ImportExport
            projectId={projectId}
            type="test_cases"
            data={testCases}
            onImportComplete={async () => {
              // Refresh test cases after import
              const supabase = createClient()
              const { data } = await supabase
                .from('test_cases')
                .select('*')
                .eq('project_id', projectId)
                .order('created_at', { ascending: false })
              if (data) {
                updateTestCases(data)
              }
            }}
          />
        </div>

        {showFilters && (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Suite
                </label>
                <select
                  value={filterSuite}
                  onChange={(e) => {
                    setFilterSuite(e.target.value)
                    resetToFirstPage()
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">All Suites</option>
                  <option value="none">No Suite</option>
                  {suites.map((suite) => (
                    <option key={suite.id} value={suite.id}>
                      {suite.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Priority
                </label>
                <select
                  value={filterPriority}
                  onChange={(e) => {
                    setFilterPriority(e.target.value)
                    resetToFirstPage()
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">All Priorities</option>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <select
                  value={filterStatus}
                  onChange={(e) => {
                    setFilterStatus(e.target.value)
                    resetToFirstPage()
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">All Statuses</option>
                  <option value="draft">Draft</option>
                  <option value="active">Active</option>
                  <option value="deprecated">Deprecated</option>
                </select>
              </div>
            </div>

            {(filterSuite !== 'all' || filterPriority !== 'all' || filterStatus !== 'all') && (
              <div className="mt-3 flex items-center justify-between">
                <span className="text-sm text-gray-600">
                  {filteredTestCases.length} of {testCases.length} test cases
                </span>
                <button
                  onClick={() => {
                    setFilterSuite('all')
                    setFilterPriority('all')
                    setFilterStatus('all')
                  }}
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {testCases.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No test cases yet</h3>
          <p className="text-gray-600 mb-4">Get started by creating your first test case</p>
          <button
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            <Plus className="w-4 h-4" />
            Create Test Case
          </button>
        </div>
      ) : filteredTestCases.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No test cases found</h3>
          <p className="text-gray-600 mb-4">Try adjusting your search or filters</p>
        </div>
      ) : (
        <>
          {/* Pagination info and Select All */}
          {filteredTestCases.length > 0 && (
            <div className="mb-4 flex items-center justify-between text-sm text-gray-600">
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedTestCases.size > 0 && selectedTestCases.size === paginatedTestCases.length}
                    onChange={toggleSelectAll}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm font-medium">Select All on Page</span>
                </label>
                <span className="text-gray-400">|</span>
                <span>
                  Showing {startIndex + 1}-{Math.min(endIndex, filteredTestCases.length)} of {filteredTestCases.length} test cases
                </span>
              </div>
              {totalPages > 1 && (
                <div className="text-gray-500">
                  Page {currentPage} of {totalPages}
                </div>
              )}
            </div>
          )}

          <div className="space-y-4">
            {paginatedTestCases.map((testCase) => (
            <div
              key={testCase.id}
              className={`bg-white rounded-lg border overflow-hidden transition ${
                selectedTestCases.has(testCase.id)
                  ? 'border-blue-500 ring-2 ring-blue-200'
                  : 'border-gray-200'
              }`}
            >
              <div className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1">
                    <input
                      type="checkbox"
                      checked={selectedTestCases.has(testCase.id)}
                      onChange={() => toggleSelectTestCase(testCase.id)}
                      className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      onClick={(e) => e.stopPropagation()}
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <FileText className="w-5 h-5 text-blue-600" />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            {testCase.test_case_id && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-200">
                                {testCase.test_case_id}
                              </span>
                            )}
                            <h3 className="text-lg font-semibold text-gray-900">{testCase.title}</h3>
                          </div>
                        </div>
                      </div>

                    <div className="flex items-center gap-2 mb-3">
                      <span className={`text-xs px-2 py-1 rounded-full ${getPriorityColor(testCase.priority || 'medium')}`}>
                        {(testCase.priority || 'medium').toUpperCase()}
                      </span>
                      <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(testCase.status || 'active')}`}>
                        {(testCase.status || 'active').toUpperCase()}
                      </span>
                      <span className="text-xs text-gray-500">
                        Updated {new Date(testCase.updated_at).toLocaleDateString('en-US')}
                      </span>
                    </div>

                      {testCase.description && (
                        <p className="text-sm text-gray-600 mb-2">{testCase.description}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 ml-4">
                    <button
                      onClick={() => openEditModal(testCase)}
                      className="p-2 text-gray-400 hover:text-blue-600 transition"
                      title="Edit"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleClone(testCase)}
                      className="p-2 text-gray-400 hover:text-green-600 transition"
                      title="Clone"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(testCase.id)}
                      className="p-2 text-gray-400 hover:text-red-600 transition"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setExpandedId(expandedId === testCase.id ? null : testCase.id)}
                      className="p-2 text-gray-400 hover:text-gray-600 transition"
                    >
                      {expandedId === testCase.id ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {expandedId === testCase.id && (
                  <div className="mt-4 pt-4 border-t border-gray-200 space-y-3">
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
                  // Show first page, last page, current page, and pages around current
                  const showPage =
                    page === 1 ||
                    page === totalPages ||
                    (page >= currentPage - 1 && page <= currentPage + 1)

                  // Show ellipsis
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
            <h2 className="text-xl font-bold mb-4">
              {editingTestCase ? 'Edit Test Case' : 'Create New Test Case'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                  Title *
                </label>
                <input
                  id="title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Login functionality test"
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
                  rows={2}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Brief description of the test case..."
                />
              </div>

              <div>
                <label htmlFor="steps" className="block text-sm font-medium text-gray-700 mb-2">
                  Steps
                </label>
                <textarea
                  id="steps"
                  value={steps}
                  onChange={(e) => setSteps(e.target.value)}
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="1. Navigate to login page&#10;2. Enter credentials&#10;3. Click submit"
                />
              </div>

              <div>
                <label htmlFor="expectedResult" className="block text-sm font-medium text-gray-700 mb-2">
                  Expected Result
                </label>
                <textarea
                  id="expectedResult"
                  value={expectedResult}
                  onChange={(e) => setExpectedResult(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="User should be successfully logged in and redirected to dashboard"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="priority" className="block text-sm font-medium text-gray-700 mb-2">
                    Priority
                  </label>
                  <select
                    id="priority"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as any)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-2">
                    Status
                  </label>
                  <select
                    id="status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="draft">Draft</option>
                    <option value="active">Active</option>
                    <option value="deprecated">Deprecated</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="suite" className="block text-sm font-medium text-gray-700 mb-2">
                  Test Suite (Optional)
                </label>
                <select
                  id="suite"
                  value={folderId || ''}
                  onChange={(e) => setFolderId(e.target.value || null)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">No Suite</option>
                  {suites.map((suite) => (
                    <option key={suite.id} value={suite.id}>
                      {suite.name}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  Organize this test case into a suite for better categorization
                </p>
              </div>

              {/* Extended Fields */}
              <div className="border-t border-gray-200 pt-4">
                <h3 className="text-md font-semibold text-gray-900 mb-4">Extended Fields</h3>

                <div className="space-y-4">
                  {/* Preconditions & Postconditions */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="preconditions" className="block text-sm font-medium text-gray-700 mb-2">
                        Preconditions
                      </label>
                      <textarea
                        id="preconditions"
                        value={preconditions}
                        onChange={(e) => setPreconditions(e.target.value)}
                        rows={2}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Setup required before test..."
                      />
                    </div>
                    <div>
                      <label htmlFor="postconditions" className="block text-sm font-medium text-gray-700 mb-2">
                        Postconditions
                      </label>
                      <textarea
                        id="postconditions"
                        value={postconditions}
                        onChange={(e) => setPostconditions(e.target.value)}
                        rows={2}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Cleanup after test..."
                      />
                    </div>
                  </div>

                  {/* Tags */}
                  <div>
                    <label htmlFor="tags" className="block text-sm font-medium text-gray-700 mb-2">
                      Tags
                    </label>
                    <div className="flex gap-2 mb-2 flex-wrap">
                      {tags.map((tag, index) => (
                        <span key={index} className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 rounded text-sm">
                          {tag}
                          <button
                            type="button"
                            onClick={() => setTags(tags.filter((_, i) => i !== index))}
                            className="text-blue-600 hover:text-blue-800"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault()
                            if (tagInput.trim() && !tags.includes(tagInput.trim())) {
                              setTags([...tags, tagInput.trim()])
                              setTagInput('')
                            }
                          }
                        }}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Type tag and press Enter..."
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (tagInput.trim() && !tags.includes(tagInput.trim())) {
                            setTags([...tags, tagInput.trim()])
                            setTagInput('')
                          }
                        }}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                      >
                        Add
                      </button>
                    </div>
                  </div>

                  {/* Severity, Type, Behavior, Automation */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="severity" className="block text-sm font-medium text-gray-700 mb-2">
                        Severity
                      </label>
                      <select
                        id="severity"
                        value={severity}
                        onChange={(e) => setSeverity(e.target.value as any)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="">Not Set</option>
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="critical">Critical</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-2">
                        Test Type
                      </label>
                      <input
                        type="text"
                        id="type"
                        value={type}
                        onChange={(e) => setType(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="functional, regression, smoke..."
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="behavior" className="block text-sm font-medium text-gray-700 mb-2">
                        Behavior
                      </label>
                      <select
                        id="behavior"
                        value={behavior}
                        onChange={(e) => setBehavior(e.target.value as any)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="">Not Set</option>
                        <option value="positive">Positive</option>
                        <option value="negative">Negative</option>
                        <option value="destructive">Destructive</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="automation" className="block text-sm font-medium text-gray-700 mb-2">
                        Automation Status
                      </label>
                      <select
                        id="automation"
                        value={automation}
                        onChange={(e) => setAutomation(e.target.value as any)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="manual">Manual</option>
                        <option value="automated">Automated</option>
                        <option value="to_be_automated">To Be Automated</option>
                      </select>
                    </div>
                  </div>

                  {/* Layer and Flaky checkbox */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="layer" className="block text-sm font-medium text-gray-700 mb-2">
                        Test Layer
                      </label>
                      <select
                        id="layer"
                        value={layer}
                        onChange={(e) => setLayer(e.target.value as any)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="">Not Set</option>
                        <option value="e2e">E2E (End-to-End)</option>
                        <option value="integration">Integration</option>
                        <option value="unit">Unit</option>
                        <option value="api">API</option>
                      </select>
                    </div>

                    <div className="flex items-end pb-2">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isFlaky}
                          onChange={(e) => setIsFlaky(e.target.checked)}
                          className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        />
                        <span className="text-sm font-medium text-gray-700">Mark as Flaky Test</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 justify-end pt-4">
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
                  {loading ? (editingTestCase ? 'Updating...' : 'Creating...') : (editingTestCase ? 'Update' : 'Create')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}