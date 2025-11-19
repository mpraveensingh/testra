'use client'

import { useState } from 'react'
import { Download, Upload, FileJson, FileText, X } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'
import { Database } from '@/types/database.types'

type TestCase = Database['public']['Tables']['test_cases']['Row']
type Defect = Database['public']['Tables']['defects']['Row']

interface ImportExportProps {
  projectId: string
  type: 'test_cases' | 'defects'
  data: TestCase[] | Defect[]
  onImportComplete: () => void
}

// Helper function to escape CSV cells
const escapeCSVCell = (cell: any): string => {
  const str = String(cell)
  const escaped = str.replace(/"/g, '""')
  return '"' + escaped + '"'
}

export default function ImportExport({ projectId, type, data, onImportComplete }: ImportExportProps) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [importFile, setImportFile] = useState<File | null>(null)
  const [importing, setImporting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [previewData, setPreviewData] = useState<any[] | null>(null)
  const [showPreview, setShowPreview] = useState(false)

  // Export to CSV
  const exportToCSV = () => {
    if (type === 'test_cases') {
      const testCases = data as TestCase[]
      const headers = [
        'Title', 'Description', 'Steps', 'Expected Result', 'Priority', 'Status',
        'Preconditions', 'Postconditions', 'Tags', 'Severity', 'Type', 'Behavior',
        'Automation', 'Is Flaky', 'Layer'
      ]
      const rows = testCases.map(tc => [
        tc.title,
        tc.description || '',
        tc.steps || '',
        tc.expected_result || '',
        tc.priority,
        tc.status,
        tc.preconditions || '',
        tc.postconditions || '',
        (tc.tags || []).join('; '),
        tc.severity || '',
        tc.type || '',
        tc.behavior || '',
        tc.automation || 'manual',
        tc.is_flaky ? 'true' : 'false',
        tc.layer || ''
      ])

      const csvRows = rows.map(row => row.map(escapeCSVCell).join(','))
      const csvContent = [headers.join(','), ...csvRows].join('\n')

      const filename = 'test_cases_' + new Date().toISOString().split('T')[0] + '.csv'
      downloadFile(csvContent, filename, 'text/csv')
    } else if (type === 'defects') {
      const defects = data as Defect[]
      const headers = ['Title', 'Description', 'Severity', 'Status', 'Reported By', 'Assigned To']
      const rows = defects.map(d => [
        d.title,
        d.description || '',
        d.severity,
        d.status,
        d.reported_by || '',
        d.assigned_to || ''
      ])

      const csvRows = rows.map(row => row.map(escapeCSVCell).join(','))
      const csvContent = [headers.join(','), ...csvRows].join('\n')

      const filename = 'defects_' + new Date().toISOString().split('T')[0] + '.csv'
      downloadFile(csvContent, filename, 'text/csv')
    }
  }

  // Export to JSON
  const exportToJSON = () => {
    if (type === 'test_cases') {
      const testCases = data as TestCase[]
      const exportData = testCases.map(tc => ({
        title: tc.title,
        description: tc.description,
        steps: tc.steps,
        expected_result: tc.expected_result,
        priority: tc.priority,
        status: tc.status,
        preconditions: tc.preconditions,
        postconditions: tc.postconditions,
        tags: tc.tags,
        severity: tc.severity,
        type: tc.type,
        behavior: tc.behavior,
        automation: tc.automation,
        is_flaky: tc.is_flaky,
        layer: tc.layer
      }))

      const jsonContent = JSON.stringify(exportData, null, 2)
      const filename = 'test_cases_' + new Date().toISOString().split('T')[0] + '.json'
      downloadFile(jsonContent, filename, 'application/json')
    } else if (type === 'defects') {
      const defects = data as Defect[]
      const exportData = defects.map(d => ({
        title: d.title,
        description: d.description,
        severity: d.severity,
        status: d.status
      }))

      const jsonContent = JSON.stringify(exportData, null, 2)
      const filename = 'defects_' + new Date().toISOString().split('T')[0] + '.json'
      downloadFile(jsonContent, filename, 'application/json')
    }
  }

  // Helper to download file
  const downloadFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', filename)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Helper to normalize and validate priority
  const normalizePriority = (priority: string | undefined): 'low' | 'medium' | 'high' | 'critical' => {
    if (!priority) return 'medium'
    const normalized = priority.toLowerCase().trim()
    const validPriorities = ['low', 'medium', 'high', 'critical']
    return validPriorities.includes(normalized) ? normalized as any : 'medium'
  }

  // Helper to normalize and validate status
  const normalizeStatus = (status: string | undefined): 'draft' | 'active' | 'deprecated' => {
    if (!status) return 'active'
    const normalized = status.toLowerCase().trim()
    const validStatuses = ['draft', 'active', 'deprecated']
    return validStatuses.includes(normalized) ? normalized as any : 'active'
  }

  // Helper to normalize and validate severity
  const normalizeSeverity = (severity: string | undefined): 'low' | 'medium' | 'high' | 'critical' | null => {
    if (!severity) return null
    const normalized = severity.toLowerCase().trim()
    const validSeverities = ['low', 'medium', 'high', 'critical']
    return validSeverities.includes(normalized) ? normalized as any : null
  }

  // Helper to normalize and validate behavior
  const normalizeBehavior = (behavior: string | undefined): 'positive' | 'negative' | 'destructive' | null => {
    if (!behavior) return null
    const normalized = behavior.toLowerCase().trim()
    const validBehaviors = ['positive', 'negative', 'destructive']
    return validBehaviors.includes(normalized) ? normalized as any : null
  }

  // Helper to normalize and validate automation
  const normalizeAutomation = (automation: string | undefined): 'manual' | 'automated' | 'to_be_automated' => {
    if (!automation) return 'manual'
    const normalized = automation.toLowerCase().trim().replace(/[\s_-]/g, '_')
    const validAutomation = ['manual', 'automated', 'to_be_automated']
    return validAutomation.includes(normalized) ? normalized as any : 'manual'
  }

  // Helper to normalize and validate layer
  const normalizeLayer = (layer: string | undefined): 'e2e' | 'integration' | 'unit' | 'api' | null => {
    if (!layer) return null
    const normalized = layer.toLowerCase().trim()
    const validLayers = ['e2e', 'integration', 'unit', 'api']
    return validLayers.includes(normalized) ? normalized as any : null
  }

  // Import from CSV
  const importFromCSV = async (file: File) => {
    const text = await file.text()
    const lines = text.split('\n').filter(line => line.trim())

    if (lines.length < 2) {
      throw new Error('CSV file is empty or invalid')
    }

    const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''))
    const rows = lines.slice(1)

    if (type === 'test_cases') {
      const testCases = rows.map(row => {
        const values = parseCSVRow(row)
        return {
          project_id: projectId,
          title: values[0] || '',
          description: values[1] || null,
          steps: values[2] || null,
          expected_result: values[3] || null,
          priority: normalizePriority(values[4]),
          status: normalizeStatus(values[5]),
          // Extended fields
          preconditions: values[6] || null,
          postconditions: values[7] || null,
          tags: values[8] ? values[8].split(';').map(t => t.trim()).filter(t => t) : null,
          severity: values[9] ? normalizeSeverity(values[9]) : null,
          type: values[10] || null,
          behavior: values[11] ? normalizeBehavior(values[11]) : null,
          automation: values[12] ? normalizeAutomation(values[12]) : 'manual',
          is_flaky: values[13] === 'true' || values[13] === '1',
          layer: values[14] ? normalizeLayer(values[14]) : null
        }
      }).filter(tc => tc.title) // Only import rows with titles

      const supabase = createClient()
      const { error } = await supabase.from('test_cases').insert(testCases)

      if (error) throw error
      return testCases.length
    } else if (type === 'defects') {
      const defects = rows.map(row => {
        const values = parseCSVRow(row)
        return {
          project_id: projectId,
          title: values[0] || '',
          description: values[1] || null,
          severity: (values[2] || 'medium') as 'critical' | 'high' | 'medium' | 'low',
          status: (values[3] || 'open') as 'open' | 'in_progress' | 'resolved' | 'closed',
          reported_by: null // Will be set by RLS/trigger
        }
      }).filter(d => d.title)

      const supabase = createClient()
      const { error } = await supabase.from('defects').insert(defects)

      if (error) throw error
      return defects.length
    }
  }

  // Import from JSON
  const importFromJSON = async (file: File) => {
    const text = await file.text()
    const jsonData = JSON.parse(text)

    if (!Array.isArray(jsonData)) {
      throw new Error('JSON file must contain an array of items')
    }

    if (type === 'test_cases') {
      const testCases = jsonData.map(item => ({
        project_id: projectId,
        title: item.title || '',
        description: item.description || null,
        steps: item.steps || null,
        expected_result: item.expected_result || null,
        priority: normalizePriority(item.priority),
        status: normalizeStatus(item.status),
        // Extended fields
        preconditions: item.preconditions || null,
        postconditions: item.postconditions || null,
        tags: Array.isArray(item.tags) ? item.tags : null,
        severity: item.severity ? normalizeSeverity(item.severity) : null,
        type: item.type || null,
        behavior: item.behavior ? normalizeBehavior(item.behavior) : null,
        automation: item.automation ? normalizeAutomation(item.automation) : 'manual',
        is_flaky: item.is_flaky === true || item.is_flaky === 'true',
        layer: item.layer ? normalizeLayer(item.layer) : null
      })).filter(tc => tc.title)

      const supabase = createClient()
      const { error } = await supabase.from('test_cases').insert(testCases)

      if (error) throw error
      return testCases.length
    } else if (type === 'defects') {
      const defects = jsonData.map(item => ({
        project_id: projectId,
        title: item.title || '',
        description: item.description || null,
        severity: (item.severity || 'medium') as 'critical' | 'high' | 'medium' | 'low',
        status: (item.status || 'open') as 'open' | 'in_progress' | 'resolved' | 'closed',
        reported_by: null
      })).filter(d => d.title)

      const supabase = createClient()
      const { error } = await supabase.from('defects').insert(defects)

      if (error) throw error
      return defects.length
    }
  }

  // Parse CSV row handling quoted values
  const parseCSVRow = (row: string): string[] => {
    const result: string[] = []
    let current = ''
    let inQuotes = false

    for (let i = 0; i < row.length; i++) {
      const char = row[i]
      const nextChar = row[i + 1]

      if (char === '"') {
        if (inQuotes && nextChar === '"') {
          current += '"'
          i++ // Skip next quote
        } else {
          inQuotes = !inQuotes
        }
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim())
        current = ''
      } else {
        current += char
      }
    }
    result.push(current.trim())

    return result
  }

  // Preview file before import
  const handlePreview = async () => {
    if (!importFile) {
      setError('Please select a file to import')
      return
    }

    setError('')

    try {
      const text = await importFile.text()
      let parsedData: any[] = []

      if (importFile.name.endsWith('.csv')) {
        const lines = text.split('\n').filter(line => line.trim())
        if (lines.length < 2) {
          throw new Error('CSV file is empty or invalid')
        }
        const rows = lines.slice(1)
        parsedData = rows.map(row => {
          const values = parseCSVRow(row)
          if (type === 'test_cases') {
            return {
              title: values[0] || '',
              description: values[1] || '',
              steps: values[2] || '',
              expected_result: values[3] || '',
              priority: normalizePriority(values[4]),
              status: normalizeStatus(values[5]),
              preconditions: values[6] || '',
              postconditions: values[7] || '',
              tags: values[8] || '',
              severity: values[9] || '',
              type: values[10] || '',
              behavior: values[11] || '',
              automation: values[12] || 'manual',
              is_flaky: values[13] || 'false',
              layer: values[14] || ''
            }
          } else {
            return {
              title: values[0] || '',
              description: values[1] || '',
              severity: values[2] || 'medium',
              status: values[3] || 'open'
            }
          }
        }).filter(item => item.title)
      } else if (importFile.name.endsWith('.json')) {
        const jsonData = JSON.parse(text)
        if (!Array.isArray(jsonData)) {
          throw new Error('JSON file must contain an array of items')
        }
        parsedData = jsonData.filter((item: any) => item.title)
      } else {
        throw new Error('Unsupported file format. Please use CSV or JSON.')
      }

      if (parsedData.length === 0) {
        throw new Error('No valid data found in file')
      }

      setPreviewData(parsedData)
      setShowPreview(true)
    } catch (err: any) {
      console.error('Preview error:', err)
      setError(err.message || 'Failed to preview file')
    }
  }

  // Handle file upload
  const handleImport = async () => {
    if (!importFile) {
      setError('Please select a file to import')
      return
    }

    setImporting(true)
    setError('')
    setSuccess('')

    try {
      let count = 0

      if (importFile.name.endsWith('.csv')) {
        count = await importFromCSV(importFile) || 0
      } else if (importFile.name.endsWith('.json')) {
        count = await importFromJSON(importFile) || 0
      } else {
        throw new Error('Unsupported file format. Please use CSV or JSON.')
      }

      setSuccess('Successfully imported ' + count + ' ' + (type === 'test_cases' ? 'test cases' : 'defects') + '!')
      setImportFile(null)
      setPreviewData(null)
      setShowPreview(false)
      onImportComplete()

      setTimeout(() => {
        setIsModalOpen(false)
        setSuccess('')
      }, 2000)
    } catch (err: any) {
      console.error('Import error:', err)
      setError(err.message || 'Failed to import file')
    } finally {
      setImporting(false)
    }
  }

  return (
    <div>
      <div className="flex gap-2">
        <button
          onClick={exportToCSV}
          className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>

        <button
          onClick={exportToJSON}
          className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm"
        >
          <FileJson className="w-4 h-4" />
          Export JSON
        </button>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition text-sm"
        >
          <Upload className="w-4 h-4" />
          Import
        </button>
      </div>

      {/* Import Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-900">
                Import {type === 'test_cases' ? 'Test Cases' : 'Defects'}
              </h3>
              <button
                onClick={() => {
                  setIsModalOpen(false)
                  setImportFile(null)
                  setError('')
                  setSuccess('')
                }}
                className="p-1 hover:bg-gray-100 rounded transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                {error}
              </div>
            )}

            {success && (
              <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
                {success}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select File (CSV or JSON)
                </label>
                <input
                  type="file"
                  accept=".csv,.json"
                  onChange={(e) => {
                    setImportFile(e.target.files?.[0] || null)
                    setError('')
                  }}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-800">
                <p className="font-semibold mb-2">CSV Format:</p>
                {type === 'test_cases' ? (
                  <code className="text-xs block overflow-x-auto">Title,Description,Steps,Expected Result,Priority,Status</code>
                ) : (
                  <code className="text-xs block overflow-x-auto">Title,Description,Severity,Status</code>
                )}
                <p className="mt-2 font-semibold">JSON Format:</p>
                <pre className="text-xs bg-white bg-opacity-50 p-2 rounded overflow-x-auto max-w-full">
                  {type === 'test_cases' ? (
                    <code>{`[
  {
    "title": "...",
    "description": "...",
    "steps": "...",
    "expected_result": "...",
    "priority": "high",
    "status": "active"
  }
]`}</code>
                  ) : (
                    <code>{`[
  {
    "title": "...",
    "description": "...",
    "severity": "high",
    "status": "open"
  }
]`}</code>
                  )}
                </pre>
              </div>
            </div>

            {/* Preview Section */}
            {showPreview && previewData && (
              <div className="mt-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-gray-900">
                    Preview ({previewData.length} {type === 'test_cases' ? 'test cases' : 'defects'})
                  </h4>
                  <button
                    onClick={() => {
                      setShowPreview(false)
                      setPreviewData(null)
                    }}
                    className="text-sm text-blue-600 hover:text-blue-700"
                  >
                    Edit File
                  </button>
                </div>
                <div className="max-h-96 overflow-auto border border-gray-200 rounded-lg">
                  <table className="w-full text-xs">
                    <thead className="bg-gray-50 sticky top-0">
                      <tr>
                        {type === 'test_cases' ? (
                          <>
                            <th className="px-2 py-2 text-left font-semibold text-gray-700 border-b">Title</th>
                            <th className="px-2 py-2 text-left font-semibold text-gray-700 border-b">Priority</th>
                            <th className="px-2 py-2 text-left font-semibold text-gray-700 border-b">Status</th>
                            <th className="px-2 py-2 text-left font-semibold text-gray-700 border-b">Automation</th>
                          </>
                        ) : (
                          <>
                            <th className="px-2 py-2 text-left font-semibold text-gray-700 border-b">Title</th>
                            <th className="px-2 py-2 text-left font-semibold text-gray-700 border-b">Severity</th>
                            <th className="px-2 py-2 text-left font-semibold text-gray-700 border-b">Status</th>
                          </>
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {previewData.slice(0, 50).map((item, idx) => (
                        <tr key={idx} className="border-b hover:bg-gray-50">
                          {type === 'test_cases' ? (
                            <>
                              <td className="px-2 py-2 text-gray-900">
                                {item.title || <span className="text-red-600 italic">Missing title</span>}
                              </td>
                              <td className="px-2 py-2">
                                <span className="px-2 py-0.5 rounded text-xs bg-gray-100">{item.priority}</span>
                              </td>
                              <td className="px-2 py-2">
                                <span className="px-2 py-0.5 rounded text-xs bg-gray-100">{item.status}</span>
                              </td>
                              <td className="px-2 py-2">
                                <span className="px-2 py-0.5 rounded text-xs bg-gray-100">{item.automation}</span>
                              </td>
                            </>
                          ) : (
                            <>
                              <td className="px-2 py-2 text-gray-900">
                                {item.title || <span className="text-red-600 italic">Missing title</span>}
                              </td>
                              <td className="px-2 py-2">
                                <span className="px-2 py-0.5 rounded text-xs bg-gray-100">{item.severity}</span>
                              </td>
                              <td className="px-2 py-2">
                                <span className="px-2 py-0.5 rounded text-xs bg-gray-100">{item.status}</span>
                              </td>
                            </>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {previewData.length > 50 && (
                    <div className="p-2 bg-blue-50 text-xs text-blue-800 text-center">
                      Showing first 50 of {previewData.length} items
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setIsModalOpen(false)
                  setImportFile(null)
                  setPreviewData(null)
                  setShowPreview(false)
                  setError('')
                  setSuccess('')
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                disabled={importing}
              >
                Cancel
              </button>
              {!showPreview ? (
                <button
                  onClick={handlePreview}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                  disabled={!importFile}
                >
                  Preview
                </button>
              ) : (
                <button
                  onClick={handleImport}
                  className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition disabled:opacity-50"
                  disabled={importing}
                >
                  {importing ? 'Importing...' : 'Confirm Import'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
