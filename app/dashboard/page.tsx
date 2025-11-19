import DashboardOverview from '@/components/DashboardOverview'

export default async function DashboardPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-2 text-gray-600">
          Welcome to your test management system
        </p>
      </div>

      <DashboardOverview />
    </div>
  )
}
