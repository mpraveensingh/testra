import { createClient } from '@/utils/supabase/server'
import ProjectsList from '@/components/ProjectsList'

export default async function ProjectsPage() {
  const supabase = await createClient()
  
  const { data: projects, error } = await supabase
    .from('projects')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching projects:', error)
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Projects</h1>
        <p className="mt-2 text-gray-600">
          Manage your test case projects
        </p>
      </div>

      <ProjectsList initialProjects={projects || []} />
    </div>
  )
}
