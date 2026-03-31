import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import TopFiveEditor from '../components/TopFiveEditor'
import TopFiveCard from '../components/TopFiveCard'
import api from '../services/api'
import { Edit3, Eye } from 'lucide-react'

export default function Dashboard() {
  const { user } = useAuth()
  const [topFive, setTopFive] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editMode, setEditMode] = useState(false)

  useEffect(() => {
    fetchTopFive()
  }, [])

  async function fetchTopFive() {
    try {
      const response = await api.get('/topfive/me')
      setTopFive(response.data)
      // If no list exists, start in edit mode
      if (!response.data) {
        setEditMode(true)
      }
    } catch (error) {
      console.error('Failed to fetch top five:', error)
    } finally {
      setLoading(false)
    }
  }

  function handleSave(data) {
    setTopFive(data)
    setEditMode(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            My Top 5
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {editMode ? 'Edit your favorite musicians' : 'Your favorite musicians'}
          </p>
        </div>
        {topFive && (
          <button
            onClick={() => setEditMode(!editMode)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
              editMode
                ? 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300'
                : 'bg-primary-600 text-white hover:bg-primary-700'
            }`}
          >
            {editMode ? (
              <>
                <Eye className="w-4 h-4" />
                Preview
              </>
            ) : (
              <>
                <Edit3 className="w-4 h-4" />
                Edit
              </>
            )}
          </button>
        )}
      </div>

      {/* Content */}
      {editMode ? (
        <TopFiveEditor initialData={topFive} onSave={handleSave} />
      ) : topFive ? (
        <TopFiveCard
          topFive={{
            ...topFive,
            user: {
              id: user.id,
              username: user.username,
              avatar: user.avatar,
            },
          }}
          showUser={false}
        />
      ) : (
        <div className="card p-12 text-center">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
            <span className="text-4xl font-bold text-gray-400">5</span>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            Create Your First Top 5
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Add your favorite musicians and share them with friends
          </p>
          <button
            onClick={() => setEditMode(true)}
            className="btn-primary"
          >
            Get Started
          </button>
        </div>
      )}

      {/* Stats */}
      {topFive && !editMode && (
        <div className="grid grid-cols-3 gap-4">
          <div className="card p-4 text-center">
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {topFive.artists?.length || 0}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">Artists</p>
          </div>
          <div className="card p-4 text-center">
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {topFive._count?.likes || 0}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">Likes</p>
          </div>
          <div className="card p-4 text-center">
            <p className="text-2xl font-bold text-gray-900 dark:text-white capitalize">
              {topFive.visibility}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">Visibility</p>
          </div>
        </div>
      )}
    </div>
  )
}
