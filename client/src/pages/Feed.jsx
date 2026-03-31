import { useState, useEffect } from 'react'
import TopFiveCard from '../components/TopFiveCard'
import api from '../services/api'
import { Users, RefreshCw } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Feed() {
  const [feed, setFeed] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    fetchFeed()
  }, [])

  async function fetchFeed() {
    try {
      const response = await api.get('/feed')
      setFeed(response.data)
    } catch (error) {
      console.error('Failed to fetch feed:', error)
    } finally {
      setLoading(false)
    }
  }

  async function handleRefresh() {
    setRefreshing(true)
    await fetchFeed()
    setRefreshing(false)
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
            Feed
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            See what people you follow are listening to
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          <RefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Feed content */}
      {feed.length > 0 ? (
        <div className="space-y-6">
          {feed.map((topFive) => (
            <TopFiveCard
              key={topFive.id}
              topFive={topFive}
              onLikeChange={fetchFeed}
            />
          ))}
        </div>
      ) : (
        <div className="card p-12 text-center">
          <Users className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            Your feed is empty
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Start following people to see their Top 5 lists here
          </p>
          <Link to="/discover" className="btn-primary">
            Discover People
          </Link>
        </div>
      )}
    </div>
  )
}
