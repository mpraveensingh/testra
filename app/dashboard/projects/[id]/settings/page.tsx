import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Settings } from 'lucide-react'
import ProjectSettings from '@/components/ProjectSettings'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function ProjectSettingsPage({ params }: PageProps) {
  const { id } = await params
  const supabase = await createClient()

  // Get current user
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    notFound()
  }

  const { data: project, error } = await supabase
    .from('projects')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !project) {
    notFound()
  }

  const { data: suites } = await supabase
    .from('folders')
    .select('*')
    .eq('project_id', id)
    .order('created_at', { ascending: false })

  // Fetch project members
  const { data: members } = await supabase
    .from('project_members')
    .select('*')
    .eq('project_id', id)
    .order('created_at', { ascending: true })

  // Get current user's role (fallback to owner if not in members table yet)
  const currentMember = members?.find(m => m.user_id === user.id)
  const currentUserRole = currentMember?.role || 'owner'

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

        <div className="flex items-center gap-3">
          <Settings className="w-8 h-8 text-gray-700" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Project Settings</h1>
            <p className="text-gray-600 mt-1">{project.name}</p>
          </div>
        </div>
      </div>

      <ProjectSettings
        projectId={id}
        projectName={project.name}
        projectDescription={project.description || ''}
        initialSuites={suites || []}
        initialMembers={members || []}
        currentUserId={user.id}
        currentUserRole={currentUserRole}
      />
    </div>
  )
}
