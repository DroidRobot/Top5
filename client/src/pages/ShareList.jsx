import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import TopFiveCard from '../components/TopFiveCard'
import api from '../services/api'
import { ArrowLeft, Sun, Moon } from 'lucide-react'

export default function ShareList() {
  const { id } = useParams()
  const { darkMode, toggleDarkMode } = useTheme()
  const [topFive, setTopFive] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchTopFive()
  }, [id])

  async function fetchTopFive() {
    try {
      const response = await api.get(`/topfive/${id}`)
      setTopFive(response.data)
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to load list')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Oops!
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">{error}</p>
          <Link to="/" className="btn-primary">
            Go Home
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center">
              <span className="text-white font-bold text-sm">5</span>
            </div>
            <span className="ml-2 text-lg font-bold text-gray-900 dark:text-white">
              Top 5
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              {darkMode ? (
                <Sun className="w-5 h-5 text-yellow-500" />
              ) : (
                <Moon className="w-5 h-5 text-gray-600" />
              )}
            </button>
            <Link to="/register" className="btn-primary text-sm">
              Join Top 5
            </Link>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-2xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {topFive.user?.username}'s Top 5 Musicians
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Check out their favorite artists
          </p>
        </div>

        <TopFiveCard topFive={topFive} />

        {/* CTA */}
        <div className="mt-8 card p-6 text-center bg-gradient-to-r from-primary-500 to-purple-600">
          <h2 className="text-xl font-bold text-white mb-2">
            Share Your Own Top 5
          </h2>
          <p className="text-primary-100 mb-4">
            Create your list and share it with friends
          </p>
          <Link
            to="/register"
            className="inline-block px-6 py-2 bg-white text-primary-600 font-medium rounded-lg hover:bg-primary-50 transition-colors"
          >
            Get Started Free
          </Link>
        </div>
      </main>
    </div>
  )
}
