'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { FolderKanban, FileText, Play, TrendingUp, CheckCircle, XCircle, Clock } from 'lucide-react'
import Link from 'next/link'

interface DashboardStats {
  totalProjects: number
  totalTestCases: number
  totalTestRuns: number
  recentPassRate: number
  activeDefects: number
}

interface RecentActivity {
  id: string
  type: 'test_run' | 'test_case' | 'defect'
  title: string
  projectName: string
  projectId: string
  date: string
  status?: string
}

export default function DashboardOverview() {
  const [stats, setStats] = useState<DashboardStats>({
    totalProjects: 0,
    totalTestCases: 0,
    totalTestRuns: 0,
    recentPassRate: 0,
    activeDefects: 0
  })
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([])
  const [recentProjects, setRecentProjects] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const supabase = createClient()

      // Fetch projects
      const { data: projects } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5)

      // Fetch test cases count
      const { count: testCasesCount } = await supabase
        .from('test_cases')
        .select('*', { count: 'exact', head: true })

      // Fetch test runs count and recent runs
      const { data: testRuns, count: testRunsCount } = await supabase
        .from('test_runs')
        .select('*, projects(name)', { count: 'exact' })
        .order('created_at', { ascending: false })
        .limit(10)

      // Fetch active defects count
      const { count: activeDefectsCount } = await supabase
        .from('defects')
        .select('*', { count: 'exact', head: true })
        .in('status', ['open', 'in_progress'])

      // Calculate recent pass rate from last 5 test runs
      if (testRuns && testRuns.length > 0) {
        const recentRunIds = testRuns.slice(0, 5).map(r => r.id)
        const { data: results } = await supabase
          .from('test_results')
          .select('status')
          .in('test_run_id', recentRunIds)

        if (results && results.length > 0) {
          const passed = results.filter(r => r.status === 'passed').length
          const total = results.length
          const passRate = Math.round((passed / total) * 100)
          setStats(prev => ({ ...prev, recentPassRate: passRate }))
        }
      }

      // Set stats
      setStats({
        totalProjects: projects?.length || 0,
        totalTestCases: testCasesCount || 0,
        totalTestRuns: testRunsCount || 0,
        recentPassRate: stats.recentPassRate,
        activeDefects: activeDefectsCount || 0
      })

      // Set recent projects
      setRecentProjects(projects || [])

      // Build recent activity from test runs
      const activity: RecentActivity[] = (testRuns || []).slice(0, 5).map(run => ({
        id: run.id,
        type: 'test_run' as const,
        title: run.name,
        projectName: (run.projects as any)?.name || 'Unknown Project',
        projectId: run.project_id,
        date: run.created_at,
        status: 'completed'
      }))

      setRecentActivity(activity)
    } catch (err) {
      console.error('Error fetching dashboard data:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-600">Loading dashboard...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm font-medium text-gray-600">Projects</div>
            <FolderKanban className="w-5 h-5 text-blue-600" />
          </div>
          <div className="text-3xl font-bold text-gray-900">{stats.totalProjects}</div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm font-medium text-gray-600">Test Cases</div>
            <FileText className="w-5 h-5 text-purple-600" />
          </div>
          <div className="text-3xl font-bold text-gray-900">{stats.totalTestCases}</div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm font-medium text-gray-600">Test Runs</div>
            <Play className="w-5 h-5 text-green-600" />
          </div>
          <div className="text-3xl font-bold text-gray-900">{stats.totalTestRuns}</div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm font-medium text-gray-600">Pass Rate</div>
            <TrendingUp className="w-5 h-5 text-blue-600" />
          </div>
          <div className="text-3xl font-bold text-gray-900">{stats.recentPassRate}%</div>
          <div className="text-xs text-gray-500 mt-1">Last 5 runs</div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm font-medium text-gray-600">Active Defects</div>
            <XCircle className="w-5 h-5 text-red-600" />
          </div>
          <div className="text-3xl font-bold text-gray-900">{stats.activeDefects}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Projects */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Projects</h2>
          {recentProjects.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No projects yet</p>
          ) : (
            <div className="space-y-3">
              {recentProjects.map((project) => (
                <Link
                  key={project.id}
                  href={`/dashboard/projects/${project.id}`}
                  className="block p-4 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <FolderKanban className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">{project.name}</h3>
                      {project.description && (
                        <p className="text-sm text-gray-600 truncate">{project.description}</p>
                      )}
                      <p className="text-xs text-gray-500 mt-1">
                        Created {new Date(project.created_at).toLocaleDateString('en-US')}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Activity</h2>
          {recentActivity.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No recent activity</p>
          ) : (
            <div className="space-y-3">
              {recentActivity.map((activity) => (
                <Link
                  key={activity.id}
                  href={`/dashboard/projects/${activity.projectId}`}
                  className="block p-4 rounded-lg border border-gray-200 hover:border-green-300 hover:bg-green-50 transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                      <Play className="w-5 h-5 text-green-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">{activity.title}</h3>
                      <p className="text-sm text-gray-600">{activity.projectName}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Clock className="w-3 h-3 text-gray-400" />
                        <p className="text-xs text-gray-500">
                          {new Date(activity.date).toLocaleString('en-US')}
                        </p>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
