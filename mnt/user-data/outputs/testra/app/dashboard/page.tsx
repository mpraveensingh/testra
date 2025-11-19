import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'
import { FolderKanban, FileText, PlayCircle } from 'lucide-react'

export default async function DashboardPage() {
  const supabase = await createClient()
  
  // Get counts for dashboard stats
  const { count: projectsCount } = await supabase
    .from('projects')
    .select('*', { count: 'exact', head: true })

  const { count: testCasesCount } = await supabase
    .from('test_cases')
    .select('*', { count: 'exact', head: true })

  const { count: testRunsCount } = await supabase
    .from('test_runs')
    .select('*', { count: 'exact', head: true })

  const stats = [
    {
      name: 'Projects',
      value: projectsCount || 0,
      icon: FolderKanban,
      href: '/dashboard/projects',
      color: 'bg-blue-500',
    },
    {
      name: 'Test Cases',
      value: testCasesCount || 0,
      icon: FileText,
      href: '/dashboard/test-cases',
      color: 'bg-green-500',
    },
    {
      name: 'Test Runs',
      value: testRunsCount || 0,
      icon: PlayCircle,
      href: '/dashboard/test-runs',
      color: 'bg-purple-500',
    },
  ]

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-2 text-gray-600">
          Welcome to your test case management system
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Link
              key={stat.name}
              href={stat.href}
              className="bg-white overflow-hidden shadow-sm rounded-lg hover:shadow-md transition-shadow"
            >
              <div className="p-6">
                <div className="flex items-center">
                  <div className={`flex-shrink-0 ${stat.color} rounded-lg p-3`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        {stat.name}
                      </dt>
                      <dd className="text-3xl font-semibold text-gray-900">
                        {stat.value}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </Link>
          )
        })}
      </div>

      <div className="mt-8 bg-white shadow-sm rounded-lg p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Getting Started
        </h2>
        <div className="space-y-4">
          <div>
            <h3 className="font-medium text-gray-900">1. Create a Project</h3>
            <p className="text-gray-600 text-sm mt-1">
              Start by creating a project to organize your test cases.
            </p>
          </div>
          <div>
            <h3 className="font-medium text-gray-900">2. Add Test Cases</h3>
            <p className="text-gray-600 text-sm mt-1">
              Create test cases with detailed steps and expected results.
            </p>
          </div>
          <div>
            <h3 className="font-medium text-gray-900">3. Run Tests</h3>
            <p className="text-gray-600 text-sm mt-1">
              Create test runs and execute your test cases to track results.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
