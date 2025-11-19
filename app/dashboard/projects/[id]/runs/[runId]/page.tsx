import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import TestExecutionInterface from '@/components/TestExecutionInterface'

interface PageProps {
  params: Promise<{ id: string; runId: string }>
}

export default async function TestRunExecutionPage({ params }: PageProps) {
  const { id, runId } = await params
  const supabase = await createClient()

  const { data: testRun, error: runError } = await supabase
    .from('test_runs')
    .select('*')
    .eq('id', runId)
    .single()

  if (runError || !testRun) {
    notFound()
  }

  const { data: project } = await supabase
    .from('projects')
    .select('name')
    .eq('id', id)
    .single()

  const { data: testCases } = await supabase
    .from('test_cases')
    .select('*')
    .eq('project_id', id)
    .eq('status', 'active')
    .order('created_at', { ascending: false })

  const { data: existingResults } = await supabase
    .from('test_results')
    .select('*')
    .eq('test_run_id', runId)

  return (
    <div>
      <div className="mb-6">
        <Link
          href={`/dashboard/projects/${id}`}
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Project
        </Link>

        <div>
          <p className="text-sm text-gray-600">{project?.name}</p>
          <h1 className="text-3xl font-bold text-gray-900">{testRun.name}</h1>
          {testRun.description && (
            <p className="text-gray-600 mt-2">{testRun.description}</p>
          )}
        </div>
      </div>

      <TestExecutionInterface
        testCases={testCases || []}
        testRunId={runId}
        existingResults={existingResults || []}
      />
    </div>
  )
}
