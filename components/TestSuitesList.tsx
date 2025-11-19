'use client'

import { useState } from 'react'
import { Plus, FolderKanban, Trash2, Edit2 } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'
import { Database } from '@/types/database.types'

type Folder = Database['public']['Tables']['folders']['Row']

interface TestSuitesListProps {
  initialSuites: Folder[]
  projectId: string
  onUpdate?: (suites: Folder[]) => void
}

export default function TestSuitesList({ initialSuites, projectId, onUpdate }: TestSuitesListProps) {
  const [suites, setSuites] = useState<Folder[]>(initialSuites)
  const [showModal, setShowModal] = useState(false)
  const [editingSuite, setEditingSuite] = useState<Folder | null>(null)
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)

  const updateSuites = (newSuites: Folder[]) => {
    setSuites(newSuites)
    onUpdate?.(newSuites)
  }

  const resetForm = () => {
    setName('')
    setEditingSuite(null)
  }

  const openCreateModal = () => {
    resetForm()
    setShowModal(true)
  }

  const openEditModal = (suite: Folder) => {
    setEditingSuite(suite)
    setName(suite.name)
    setShowModal(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const supabase = createClient()

      if (editingSuite) {
        // Update existing suite
        const { data, error } = await supabase
          .from('folders')
          .update({ name })
          .eq('id', editingSuite.id)
          .select()
          .single()

        if (error) {
          console.error('Error updating suite:', error)
        } else if (data) {
          updateSuites(suites.map(s => s.id === data.id ? data : s))
          setShowModal(false)
          resetForm()
        }
      } else {
        // Create new suite
        const { data, error } = await supabase
          .from('folders')
          .insert({
            project_id: projectId,
            name,
          })
          .select()
          .single()

        if (error) {
          console.error('Error creating suite:', error)
        } else if (data) {
          updateSuites([data, ...suites])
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
    if (!confirm('Are you sure you want to delete this test suite? Test cases in this suite will not be deleted.')) {
      return
    }

    try {
      const supabase = createClient()
      const { error } = await supabase
        .from('folders')
        .delete()
        .eq('id', id)

      if (error) {
        console.error('Error deleting suite:', error)
      } else {
        updateSuites(suites.filter(s => s.id !== id))
      }
    } catch (err) {
      console.error('Unexpected error:', err)
    }
  }

  return (
    <div>
      <div className="mb-4">
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          <Plus className="w-4 h-4" />
          New Suite
        </button>
      </div>

      {suites.length === 0 ? (
        <div className="text-center py-8 bg-gray-50 rounded-lg border border-gray-200">
          <FolderKanban className="w-10 h-10 text-gray-400 mx-auto mb-3" />
          <p className="text-sm text-gray-600 mb-3">No test suites yet</p>
          <button
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            <Plus className="w-4 h-4" />
            Create Suite
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {suites.map((suite) => (
            <div
              key={suite.id}
              className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg hover:shadow-sm transition"
            >
              <div className="flex items-center gap-3">
                <FolderKanban className="w-5 h-5 text-blue-600" />
                <span className="font-medium text-gray-900">{suite.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => openEditModal(suite)}
                  className="p-1.5 text-gray-400 hover:text-blue-600 transition"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(suite.id)}
                  className="p-1.5 text-gray-400 hover:text-red-600 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h2 className="text-xl font-bold mb-4">
              {editingSuite ? 'Edit Test Suite' : 'Create New Test Suite'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                  Suite Name *
                </label>
                <input
                  id="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., Authentication Tests, API Tests"
                />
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
                  {loading ? (editingSuite ? 'Updating...' : 'Creating...') : (editingSuite ? 'Update' : 'Create')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
