import Head from 'next/head'
import Link from 'next/link'

export default function Home() {
  return (
    <>
      <Head>
        <title>Ad Agency SaaS - AI-Powered Ad Management</title>
        <meta name="description" content="Next-generation ad management platform" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <main className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
        <nav className="border-b bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16 items-center">
              <div className="text-2xl font-bold text-gray-900">AdAgency</div>
              <div className="flex gap-4">
                <Link href="/pricing" className="text-gray-700 hover:text-gray-900">
                  Pricing
                </Link>
                <Link href="/auth/login" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                  Login
                </Link>
              </div>
            </div>
          </div>
        </nav>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-5xl font-bold text-gray-900 mb-6">
              AI-Powered Ad Management
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Create, optimize, and scale your ad campaigns across Meta, Google, and Bing with intelligent automation.
            </p>
            <div className="flex gap-4 justify-center">
              <Link href="/auth/login" className="px-8 py-3 bg-blue-600 text-white rounded-lg text-lg font-semibold hover:bg-blue-700">
                Get Started
              </Link>
              <Link href="/pricing" className="px-8 py-3 border-2 border-gray-300 text-gray-700 rounded-lg text-lg font-semibold hover:border-gray-400">
                View Pricing
              </Link>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
