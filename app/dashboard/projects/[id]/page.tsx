import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, FolderKanban, Settings } from 'lucide-react'
import ProjectTabs from '@/components/ProjectTabs'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function ProjectPage({ params }: PageProps) {
  const { id } = await params
  const supabase = await createClient()
  
  const { data: project, error } = await supabase
    .from('projects')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !project) {
    notFound()
  }

  const { data: testCases } = await supabase
    .from('test_cases')
    .select('*')
    .eq('project_id', id)
    .order('created_at', { ascending: false })

  const { data: testRuns } = await supabase
    .from('test_runs')
    .select('*')
    .eq('project_id', id)
    .order('created_at', { ascending: false })

  const { data: allResults } = await supabase
    .from('test_results')
    .select('status, test_run_id')
    .in('test_run_id', testRuns?.map(tr => tr.id) || [])

  const { data: suites } = await supabase
    .from('folders')
    .select('*')
    .eq('project_id', id)
    .order('name', { ascending: true })

  const { data: defects } = await supabase
    .from('defects')
    .select('*')
    .eq('project_id', id)
    .order('created_at', { ascending: false })

  return (
    <div>
      <div className="mb-6">
        <Link 
          href="/dashboard/projects"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Projects
        </Link>
        
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center">
              <FolderKanban className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{project.name}</h1>
              {project.description && (
                <p className="text-gray-600 mt-1">{project.description}</p>
              )}
              <p className="text-sm text-gray-500 mt-2">
                Created {new Date(project.created_at).toLocaleDateString('en-US')}
              </p>
            </div>
          </div>
          <Link
            href={`/dashboard/projects/${id}/settings`}
            className="flex items-center gap-2 px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition"
          >
            <Settings className="w-4 h-4" />
            Settings
          </Link>
        </div>
      </div>

      <ProjectTabs
        testCases={testCases || []}
        testRuns={testRuns || []}
        suites={suites || []}
        defects={defects || []}
        projectId={id}
        initialResults={allResults || []}
      />
    </div>
  )
}

