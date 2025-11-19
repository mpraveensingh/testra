'use client'

import { useState } from 'react'
import { Plus, Bug, Trash2, Edit, Search, Filter, AlertCircle } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'
import { Database } from '@/types/database.types'
import ImportExport from './ImportExport'

type Defect = Database['public']['Tables']['defects']['Row']
type TestCase = Database['public']['Tables']['test_cases']['Row']

interface DefectsListProps {
  initialDefects: Defect[]
  projectId: string
  testCases: TestCase[]
  onUpdate?: (defects: Defect[]) => void
}

export default function DefectsList({ initialDefects, projectId, testCases, onUpdate }: DefectsListProps) {
  const [defects, setDefects] = useState<Defect[]>(initialDefects)
  const [showModal, setShowModal] = useState(false)
  const [editingDefect, setEditingDefect] = useState<Defect | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterSeverity, setFilterSeverity] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [showFilters, setShowFilters] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 50
  const [selectedDefects, setSelectedDefects] = useState<Set<string>>(new Set())
  const [showBulkActions, setShowBulkActions] = useState(false)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [severity, setSeverity] = useState<'low' | 'medium' | 'high' | 'critical'>('medium')
  const [status, setStatus] = useState<'open' | 'in_progress' | 'resolved' | 'closed' | 'reopened'>('open')
  const [testCaseId, setTestCaseId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const updateDefects = (newDefects: Defect[]) => {
    setDefects(newDefects)
    onUpdate?.(newDefects)
  }

  const filteredDefects = defects.filter(defect => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      const matchesSearch =
        defect.title.toLowerCase().includes(query) ||
        defect.description?.toLowerCase().includes(query)
      if (!matchesSearch) return false
    }

    if (filterSeverity !== 'all' && defect.severity !== filterSeverity) return false
    if (filterStatus !== 'all' && defect.status !== filterStatus) return false

    return true
  })

  // Pagination calculations
  const totalPages = Math.ceil(filteredDefects.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedDefects = filteredDefects.slice(startIndex, endIndex)

  // Reset to page 1 when filters change
  const resetToFirstPage = () => {
    if (currentPage !== 1) {
      setCurrentPage(1)
    }
  }

  const resetForm = () => {
    setTitle('')
    setDescription('')
    setSeverity('medium')
    setStatus('open')
    setTestCaseId(null)
    setEditingDefect(null)
  }

  const openCreateModal = () => {
    resetForm()
    setShowModal(true)
  }

  const openEditModal = (defect: Defect) => {
    setEditingDefect(defect)
    setTitle(defect.title)
    setDescription(defect.description || '')
    setSeverity(defect.severity as any || 'medium')
    setStatus(defect.status as any || 'open')
    setTestCaseId(defect.test_case_id)
    setShowModal(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) return

      if (editingDefect) {
        const updates: any = {
          title,
          description,
          severity,
          status,
          test_case_id: testCaseId,
        }

        if (status === 'resolved' && editingDefect.status !== 'resolved') {
          updates.resolved_at = new Date().toISOString()
        }

        const { data, error } = await supabase
          .from('defects')
          .update(updates)
          .eq('id', editingDefect.id)
          .select()
          .single()

        if (error) {
          console.error('Error updating defect:', error)
        } else if (data) {
          updateDefects(defects.map(d => d.id === data.id ? data : d))
          setShowModal(false)
          resetForm()
        }
      } else {
        const { data, error } = await supabase
          .from('defects')
          .insert({
            project_id: projectId,
            title,
            description,
            severity,
            status,
            test_case_id: testCaseId,
            reported_by: user.id,
          })
          .select()
          .single()

        if (error) {
          console.error('Error creating defect:', error)
        } else if (data) {
          updateDefects([data, ...defects])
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
    if (!confirm('Are you sure you want to delete this defect?')) {
      return
    }

    try {
      const supabase = createClient()
      const { error } = await supabase
        .from('defects')
        .delete()
        .eq('id', id)

      if (error) {
        console.error('Error deleting defect:', error)
      } else {
        updateDefects(defects.filter(d => d.id !== id))
      }
    } catch (err) {
      console.error('Unexpected error:', err)
    }
  }

  // Bulk selection handlers
  const toggleSelectDefect = (id: string) => {
    const newSelected = new Set(selectedDefects)
    if (newSelected.has(id)) {
      newSelected.delete(id)
    } else {
      newSelected.add(id)
    }
    setSelectedDefects(newSelected)
  }

  const toggleSelectAll = () => {
    if (selectedDefects.size === paginatedDefects.length) {
      setSelectedDefects(new Set())
    } else {
      setSelectedDefects(new Set(paginatedDefects.map(d => d.id)))
    }
  }

  // Bulk operations
  const handleBulkDelete = async () => {
    if (selectedDefects.size === 0) return

    if (!confirm(`Are you sure you want to delete ${selectedDefects.size} defect(s)?`)) {
      return
    }

    try {
      const supabase = createClient()
      const idsToDelete = Array.from(selectedDefects)

      const { error } = await supabase
        .from('defects')
        .delete()
        .in('id', idsToDelete)

      if (error) {
        console.error('Error deleting defects:', error)
        alert('Failed to delete some defects')
      } else {
        updateDefects(defects.filter(d => !selectedDefects.has(d.id)))
        setSelectedDefects(new Set())
        setShowBulkActions(false)
      }
    } catch (err) {
      console.error('Unexpected error:', err)
      alert('An unexpected error occurred')
    }
  }

  const handleBulkUpdate = async (field: 'severity' | 'status', value: string) => {
    if (selectedDefects.size === 0) return

    try {
      const supabase = createClient()
      const idsToUpdate = Array.from(selectedDefects)

      const updateData: any = {}
      updateData[field] = value

      const { error } = await supabase
        .from('defects')
        .update(updateData)
        .in('id', idsToUpdate)

      if (error) {
        console.error('Error updating defects:', error)
        alert('Failed to update defects')
      } else {
        // Refresh the defects
        const { data } = await supabase
          .from('defects')
          .select('*')
          .eq('project_id', projectId)
          .order('created_at', { ascending: false })

        if (data) {
          updateDefects(data)
        }
        setSelectedDefects(new Set())
        setShowBulkActions(false)
      }
    } catch (err) {
      console.error('Unexpected error:', err)
      alert('An unexpected error occurred')
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-300'
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-300'
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-300'
      case 'low': return 'bg-green-100 text-green-800 border-green-300'
      default: return 'bg-gray-100 text-gray-800 border-gray-300'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-blue-100 text-blue-800'
      case 'in_progress': return 'bg-purple-100 text-purple-800'
      case 'resolved': return 'bg-green-100 text-green-800'
      case 'closed': return 'bg-gray-100 text-gray-800'
      case 'reopened': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusCounts = () => {
    return {
      open: defects.filter(d => d.status === 'open').length,
      in_progress: defects.filter(d => d.status === 'in_progress').length,
      resolved: defects.filter(d => d.status === 'resolved').length,
      closed: defects.filter(d => d.status === 'closed').length,
    }
  }

  const statusCounts = getStatusCounts()

  return (
    <div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg border border-blue-200 p-4">
          <div className="text-sm font-medium text-blue-600 mb-1">Open</div>
          <div className="text-2xl font-bold text-blue-600">{statusCounts.open}</div>
        </div>
        <div className="bg-white rounded-lg border border-purple-200 p-4">
          <div className="text-sm font-medium text-purple-600 mb-1">In Progress</div>
          <div className="text-2xl font-bold text-purple-600">{statusCounts.in_progress}</div>
        </div>
        <div className="bg-white rounded-lg border border-green-200 p-4">
          <div className="text-sm font-medium text-green-600 mb-1">Resolved</div>
          <div className="text-2xl font-bold text-green-600">{statusCounts.resolved}</div>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="text-sm font-medium text-gray-600 mb-1">Closed</div>
          <div className="text-2xl font-bold text-gray-600">{statusCounts.closed}</div>
        </div>
      </div>

      <div className="mb-6 space-y-4">
        {/* Bulk Actions Bar */}
        {selectedDefects.size > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-blue-900">
                {selectedDefects.size} selected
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
                onClick={() => setSelectedDefects(new Set())}
                className="px-3 py-1.5 bg-gray-200 text-gray-700 text-sm rounded-lg hover:bg-gray-300 transition"
              >
                Clear Selection
              </button>
            </div>

            {showBulkActions && (
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Change Severity</label>
                  <select
                    onChange={(e) => {
                      if (e.target.value) handleBulkUpdate('severity', e.target.value)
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
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                    <option value="reopened">Reopened</option>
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
              placeholder="Search defects..."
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
              showFilters || filterSeverity !== 'all' || filterStatus !== 'all'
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
            Report Defect
          </button>
          <ImportExport
            projectId={projectId}
            type="defects"
            data={defects}
            onImportComplete={async () => {
              // Refresh defects after import
              const supabase = createClient()
              const { data } = await supabase
                .from('defects')
                .select('*')
                .eq('project_id', projectId)
                .order('created_at', { ascending: false })
              if (data) {
                setDefects(data)
                onUpdate?.(data)
              }
            }}
          />
        </div>

        {showFilters && (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Severity
                </label>
                <select
                  value={filterSeverity}
                  onChange={(e) => {
                    setFilterSeverity(e.target.value)
                    resetToFirstPage()
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">All Severities</option>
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
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                  <option value="reopened">Reopened</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {defects.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
          <Bug className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No defects reported</h3>
          <p className="text-gray-600 mb-4">Start tracking bugs and issues</p>
          <button
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            <Plus className="w-4 h-4" />
            Report First Defect
          </button>
        </div>
      ) : filteredDefects.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
          <Bug className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No defects found</h3>
          <p className="text-gray-600">Try adjusting your search or filters</p>
        </div>
      ) : (
        <>
          {/* Pagination info and Select All */}
          {filteredDefects.length > 0 && (
            <div className="mb-4 flex items-center justify-between text-sm text-gray-600">
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedDefects.size > 0 && selectedDefects.size === paginatedDefects.length}
                    onChange={toggleSelectAll}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm font-medium">Select All on Page</span>
                </label>
                <span className="text-gray-400">|</span>
                <span>
                  Showing {startIndex + 1}-{Math.min(endIndex, filteredDefects.length)} of {filteredDefects.length} defects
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
            {paginatedDefects.map((defect) => {
            const linkedTestCase = testCases.find(tc => tc.id === defect.test_case_id)

            return (
              <div
                key={defect.id}
                className={`bg-white rounded-lg border-2 p-4 transition ${
                  selectedDefects.has(defect.id)
                    ? 'ring-2 ring-blue-500'
                    : ''
                } ${getSeverityColor(defect.severity || 'medium')}`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-start gap-3 flex-1">
                    <input
                      type="checkbox"
                      checked={selectedDefects.has(defect.id)}
                      onChange={() => toggleSelectDefect(defect.id)}
                      className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      onClick={(e) => e.stopPropagation()}
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <AlertCircle className="w-5 h-5 text-current" />
                        <h3 className="text-lg font-semibold text-gray-900">{defect.title}</h3>
                      </div>

                    <div className="flex items-center gap-2 mb-2">
                      <span className={`text-xs px-2 py-1 rounded-full ${getSeverityColor(defect.severity || 'medium')}`}>
                        {(defect.severity || 'medium').toUpperCase()}
                      </span>
                      <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(defect.status || 'open')}`}>
                        {(defect.status || 'open').replace('_', ' ').toUpperCase()}
                      </span>
                      {linkedTestCase && (
                        <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-800">
                          Test Case: {linkedTestCase.title}
                        </span>
                      )}
                    </div>

                    {defect.description && (
                      <p className="text-sm text-gray-700 mb-2">{defect.description}</p>
                    )}

                      <div className="text-xs text-gray-500">
                        Created {new Date(defect.created_at).toLocaleDateString('en-US')}
                        {defect.resolved_at && ` • Resolved ${new Date(defect.resolved_at).toLocaleDateString('en-US')}`}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 ml-4">
                    <button
                      onClick={() => openEditModal(defect)}
                      className="p-2 text-gray-400 hover:text-blue-600 transition"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(defect.id)}
                      className="p-2 text-gray-400 hover:text-red-600 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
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
            <h2 className="text-xl font-bold mb-4">
              {editingDefect ? 'Edit Defect' : 'Report New Defect'}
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
                  placeholder="Login button not working"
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
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Describe the defect in detail..."
                />
              </div>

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
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                    <option value="reopened">Reopened</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="testCase" className="block text-sm font-medium text-gray-700 mb-2">
                  Related Test Case (Optional)
                </label>
                <select
                  id="testCase"
                  value={testCaseId || ''}
                  onChange={(e) => setTestCaseId(e.target.value || null)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">None</option>
                  {testCases.map((tc) => (
                    <option key={tc.id} value={tc.id}>
                      {tc.title}
                    </option>
                  ))}
                </select>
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
                  {loading ? (editingDefect ? 'Updating...' : 'Creating...') : (editingDefect ? 'Update' : 'Report Defect')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
