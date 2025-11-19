'use client'

import { useState } from 'react'
import { Plus, Layers, Trash2, Edit, Search, X } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'
import { Database } from '@/types/database.types'

type SharedStep = Database['public']['Tables']['shared_steps']['Row']

interface SharedStepsListProps {
  initialSharedSteps: SharedStep[]
  projectId: string
  onUpdate?: (sharedSteps: SharedStep[]) => void
}

export default function SharedStepsList({ initialSharedSteps, projectId, onUpdate }: SharedStepsListProps) {
  const [sharedSteps, setSharedSteps] = useState<SharedStep[]>(initialSharedSteps)
  const [searchQuery, setSearchQuery] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingStep, setEditingStep] = useState<SharedStep | null>(null)
  const [loading, setLoading] = useState(false)

  // Form state
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [action, setAction] = useState('')
  const [expectedResult, setExpectedResult] = useState('')
  const [testData, setTestData] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState('')

  const updateSharedSteps = (newSteps: SharedStep[]) => {
    setSharedSteps(newSteps)
    onUpdate?.(newSteps)
  }

  const filteredSteps = sharedSteps.filter(step => {
    if (!searchQuery) return true
    const query = searchQuery.toLowerCase()
    return (
      step.name.toLowerCase().includes(query) ||
      step.description?.toLowerCase().includes(query) ||
      step.action.toLowerCase().includes(query) ||
      step.expected_result?.toLowerCase().includes(query)
    )
  })

  const resetForm = () => {
    setName('')
    setDescription('')
    setAction('')
    setExpectedResult('')
    setTestData('')
    setTags([])
    setTagInput('')
    setEditingStep(null)
  }

  const openCreateModal = () => {
    resetForm()
    setShowModal(true)
  }

  const openEditModal = (step: SharedStep) => {
    setEditingStep(step)
    setName(step.name)
    setDescription(step.description || '')
    setAction(step.action)
    setExpectedResult(step.expected_result || '')
    setTestData(step.test_data ? JSON.stringify(step.test_data, null, 2) : '')
    setTags(step.tags || [])
    setShowModal(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const supabase = createClient()

      // Get current user
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const stepData = {
        project_id: projectId,
        name,
        description: description || null,
        action,
        expected_result: expectedResult || null,
        test_data: testData ? JSON.parse(testData) : null,
        tags: tags.length > 0 ? tags : null,
        created_by: user.id
      }

      if (editingStep) {
        // Update existing step
        const { data, error } = await supabase
          .from('shared_steps')
          .update(stepData)
          .eq('id', editingStep.id)
          .select()
          .single()

        if (error) {
          console.error('Error updating shared step:', error)
          alert('Failed to update shared step')
        } else if (data) {
          updateSharedSteps(sharedSteps.map(s => s.id === data.id ? data : s))
          setShowModal(false)
          resetForm()
        }
      } else {
        // Create new step
        const { data, error } = await supabase
          .from('shared_steps')
          .insert(stepData)
          .select()
          .single()

        if (error) {
          console.error('Error creating shared step:', error)
          alert('Failed to create shared step')
        } else if (data) {
          updateSharedSteps([data, ...sharedSteps])
          setShowModal(false)
          resetForm()
        }
      }
    } catch (err: any) {
      console.error('Unexpected error:', err)
      alert(err.message || 'An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this shared step?')) {
      return
    }

    try {
      const supabase = createClient()
      const { error } = await supabase
        .from('shared_steps')
        .delete()
        .eq('id', id)

      if (error) {
        console.error('Error deleting shared step:', error)
        alert('Failed to delete shared step')
      } else {
        updateSharedSteps(sharedSteps.filter(s => s.id !== id))
      }
    } catch (err) {
      console.error('Unexpected error:', err)
      alert('An unexpected error occurred')
    }
  }

  return (
    <div>
      <div className="mb-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search shared steps..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            <Plus className="w-4 h-4" />
            New Shared Step
          </button>
        </div>
      </div>

      {sharedSteps.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
          <Layers className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No shared steps yet</h3>
          <p className="text-gray-600 mb-4">Create reusable steps that can be used across multiple test cases</p>
          <button
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            <Plus className="w-4 h-4" />
            Create Shared Step
          </button>
        </div>
      ) : filteredSteps.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
          <Layers className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No steps found</h3>
          <p className="text-gray-600 mb-4">Try adjusting your search query</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredSteps.map((step) => (
            <div
              key={step.id}
              className="bg-white rounded-lg border border-gray-200 p-4 hover:border-blue-300 transition"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Layers className="w-5 h-5 text-blue-600" />
                    <h3 className="text-lg font-semibold text-gray-900">{step.name}</h3>
                  </div>
                  {step.description && (
                    <p className="text-sm text-gray-600 mb-2">{step.description}</p>
                  )}
                  <div className="space-y-2">
                    <div>
                      <span className="text-xs font-semibold text-gray-700">Action:</span>
                      <p className="text-sm text-gray-600">{step.action}</p>
                    </div>
                    {step.expected_result && (
                      <div>
                        <span className="text-xs font-semibold text-gray-700">Expected Result:</span>
                        <p className="text-sm text-gray-600">{step.expected_result}</p>
                      </div>
                    )}
                  </div>
                  {step.tags && step.tags.length > 0 && (
                    <div className="flex gap-2 mt-2 flex-wrap">
                      {step.tags.map((tag, index) => (
                        <span key={index} className="inline-flex items-center px-2 py-0.5 bg-blue-100 text-blue-800 rounded text-xs">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 ml-4">
                  <button
                    onClick={() => openEditModal(step)}
                    className="p-2 text-gray-400 hover:text-blue-600 transition"
                    title="Edit"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(step.id)}
                    className="p-2 text-gray-400 hover:text-red-600 transition"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">
                {editingStep ? 'Edit Shared Step' : 'Create New Shared Step'}
              </h2>
              <button
                onClick={() => {
                  setShowModal(false)
                  resetForm()
                }}
                className="p-1 hover:bg-gray-100 rounded transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                  Step Name *
                </label>
                <input
                  id="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Login to application"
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
                  placeholder="Brief description of what this step does..."
                />
              </div>

              <div>
                <label htmlFor="action" className="block text-sm font-medium text-gray-700 mb-2">
                  Action *
                </label>
                <textarea
                  id="action"
                  required
                  value={action}
                  onChange={(e) => setAction(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="1. Navigate to login page&#10;2. Enter username and password&#10;3. Click login button"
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
                  rows={2}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="User should be successfully logged in"
                />
              </div>

              <div>
                <label htmlFor="testData" className="block text-sm font-medium text-gray-700 mb-2">
                  Test Data (JSON format)
                </label>
                <textarea
                  id="testData"
                  value={testData}
                  onChange={(e) => setTestData(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
                  placeholder='{"username": "testuser", "password": "test123"}'
                />
                <p className="text-xs text-gray-500 mt-1">
                  Optional: Enter test data in JSON format
                </p>
              </div>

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
                  {loading ? (editingStep ? 'Updating...' : 'Creating...') : (editingStep ? 'Update' : 'Create')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
