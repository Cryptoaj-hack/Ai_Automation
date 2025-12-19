import Head from 'next/head'

export default function AdminDashboard() {
  return (
    <>
      <Head>
        <title>Admin Dashboard - Ad Agency SaaS</title>
      </Head>
      <div className="min-h-screen bg-gray-100">
        <nav className="bg-white shadow">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16 items-center">
              <div className="text-xl font-bold text-gray-900">Admin Panel</div>
              <button className="px-4 py-2 text-gray-700 hover:text-gray-900">
                Logout
              </button>
            </div>
          </div>
        </nav>

        <div className="flex h-[calc(100vh-4rem)]">
          <aside className="w-64 bg-white shadow">
            <nav className="p-4 space-y-2">
              <a href="#" className="block px-4 py-2 bg-blue-50 text-blue-700 rounded-lg font-medium">
                Dashboard
              </a>
              <a href="#" className="block px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-lg">
                Users
              </a>
              <a href="#" className="block px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-lg">
                Agencies
              </a>
              <a href="#" className="block px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-lg">
                Payment Gateways
              </a>
              <a href="#" className="block px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-lg">
                Commissions
              </a>
              <a href="#" className="block px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-lg">
                OAuth Providers
              </a>
              <a href="#" className="block px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-lg">
                Audit Logs
              </a>
              <a href="#" className="block px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-lg">
                Settings
              </a>
            </nav>
          </aside>

          <main className="flex-1 p-8 overflow-auto">
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Admin Dashboard</h1>

            <div className="grid md:grid-cols-4 gap-6 mb-8">
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-gray-600 text-sm font-medium mb-2">Total Users</h3>
                <p className="text-3xl font-bold text-gray-900">0</p>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-gray-600 text-sm font-medium mb-2">Active Agencies</h3>
                <p className="text-3xl font-bold text-gray-900">0</p>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-gray-600 text-sm font-medium mb-2">Total Revenue</h3>
                <p className="text-3xl font-bold text-gray-900">$0</p>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-gray-600 text-sm font-medium mb-2">Active Campaigns</h3>
                <p className="text-3xl font-bold text-gray-900">0</p>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow">
              <div className="p-6 border-b">
                <h2 className="text-xl font-bold text-gray-900">Recent Activity</h2>
              </div>
              <div className="p-6">
                <p className="text-gray-600 text-center py-8">No recent activity</p>
              </div>
            </div>
          </main>
        </div>
      </div>
    </>
  )
}
