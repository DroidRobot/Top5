import { useState, useEffect } from 'react'
import TopFiveCard from '../components/TopFiveCard'
import UserCard from '../components/UserCard'
import api from '../services/api'
import { Search, TrendingUp, Clock, Users } from 'lucide-react'

export default function Discover() {
  const [activeTab, setActiveTab] = useState('popular')
  const [lists, setLists] = useState([])
  const [trending, setTrending] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [loading, setLoading] = useState(true)
  const [searching, setSearching] = useState(false)

  useEffect(() => {
    fetchData()
  }, [activeTab])

  async function fetchData() {
    setLoading(true)
    try {
      if (activeTab === 'popular') {
        const response = await api.get('/topfive/discover/popular')
        setLists(response.data)
      } else if (activeTab === 'recent') {
        const response = await api.get('/topfive/discover/recent')
        setLists(response.data)
      } else if (activeTab === 'trending') {
        const response = await api.get('/feed/trending')
        setTrending(response.data)
      }
    } catch (error) {
      console.error('Failed to fetch data:', error)
    } finally {
      setLoading(false)
    }
  }

  async function handleSearch(e) {
    e.preventDefault()
    if (!searchQuery.trim() || searchQuery.length < 2) return

    setSearching(true)
    try {
      const response = await api.get(`/users/search?q=${encodeURIComponent(searchQuery)}`)
      setSearchResults(response.data)
      setActiveTab('search')
    } catch (error) {
      console.error('Failed to search:', error)
    } finally {
      setSearching(false)
    }
  }

  const tabs = [
    { id: 'popular', label: 'Popular', icon: TrendingUp },
    { id: 'recent', label: 'Recent', icon: Clock },
    { id: 'trending', label: 'Trending Artists', icon: TrendingUp },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Discover
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Find new music through other people's Top 5 lists
        </p>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search users..."
          className="input pl-12 pr-24"
        />
        <button
          type="submit"
          disabled={searching || searchQuery.length < 2}
          className="absolute right-2 top-1/2 -translate-y-1/2 btn-primary py-1.5 px-4 text-sm"
        >
          {searching ? 'Searching...' : 'Search'}
        </button>
      </form>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveTab(tab.id)
              setSearchResults([])
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              activeTab === tab.id
                ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/50 dark:text-primary-300'
                : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
        {activeTab === 'search' && (
          <button
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-primary-100 text-primary-700 dark:bg-primary-900/50 dark:text-primary-300"
          >
            <Users className="w-4 h-4" />
            Search Results
          </button>
        )}
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[300px]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
        </div>
      ) : activeTab === 'search' ? (
        <div className="space-y-4">
          {searchResults.length > 0 ? (
            searchResults.map((user) => (
              <UserCard key={user.id} user={user} />
            ))
          ) : (
            <div className="card p-12 text-center">
              <Users className="w-12 h-12 mx-auto text-gray-400 mb-4" />
              <p className="text-gray-500 dark:text-gray-400">
                No users found for "{searchQuery}"
              </p>
            </div>
          )}
        </div>
      ) : activeTab === 'trending' ? (
        <div className="card overflow-hidden">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <h2 className="font-semibold text-gray-900 dark:text-white">
              Most Featured Artists
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Artists that appear most frequently in Top 5 lists
            </p>
          </div>
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {trending.length > 0 ? (
              trending.map((artist, index) => (
                <div
                  key={artist.name}
                  className="flex items-center p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm ${
                      index < 3
                        ? index === 0
                          ? 'bg-gradient-to-br from-yellow-400 to-yellow-600'
                          : index === 1
                          ? 'bg-gradient-to-br from-gray-300 to-gray-500'
                          : 'bg-gradient-to-br from-amber-600 to-amber-800'
                        : 'bg-gray-400'
                    }`}
                  >
                    {index + 1}
                  </div>
                  <div className="ml-4 flex-1">
                    <p className="font-medium text-gray-900 dark:text-white">
                      {artist.name}
                    </p>
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    {artist.count} {artist.count === 1 ? 'list' : 'lists'}
                  </div>
                </div>
              ))
            ) : (
              <div className="p-12 text-center text-gray-500 dark:text-gray-400">
                No trending artists yet
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {lists.length > 0 ? (
            lists.map((topFive) => (
              <TopFiveCard
                key={topFive.id}
                topFive={topFive}
                onLikeChange={fetchData}
              />
            ))
          ) : (
            <div className="card p-12 text-center">
              <p className="text-gray-500 dark:text-gray-400">
                No lists found
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
