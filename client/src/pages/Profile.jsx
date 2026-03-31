import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import TopFiveCard from '../components/TopFiveCard'
import UserCard from '../components/UserCard'
import api from '../services/api'
import { Calendar, Users, UserPlus, UserMinus, ArrowLeft } from 'lucide-react'
import toast from 'react-hot-toast'

export default function Profile() {
  const { username } = useParams()
  const { user: currentUser } = useAuth()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('list')
  const [followers, setFollowers] = useState([])
  const [following, setFollowing] = useState([])
  const [loadingFollow, setLoadingFollow] = useState(false)

  const isOwnProfile = currentUser?.username === username

  useEffect(() => {
    fetchUser()
  }, [username])

  async function fetchUser() {
    setLoading(true)
    try {
      const response = await api.get(`/users/username/${username}`)
      setUser(response.data)
    } catch (error) {
      console.error('Failed to fetch user:', error)
    } finally {
      setLoading(false)
    }
  }

  async function fetchFollowers() {
    try {
      const response = await api.get(`/users/${user.id}/followers`)
      setFollowers(response.data)
    } catch (error) {
      console.error('Failed to fetch followers:', error)
    }
  }

  async function fetchFollowing() {
    try {
      const response = await api.get(`/users/${user.id}/following`)
      setFollowing(response.data)
    } catch (error) {
      console.error('Failed to fetch following:', error)
    }
  }

  async function handleFollow() {
    if (loadingFollow) return
    setLoadingFollow(true)

    try {
      if (user.isFollowing) {
        await api.delete(`/users/${user.id}/follow`)
        toast.success(`Unfollowed ${user.username}`)
      } else {
        await api.post(`/users/${user.id}/follow`)
        toast.success(`Following ${user.username}`)
      }
      setUser(prev => ({
        ...prev,
        isFollowing: !prev.isFollowing,
        _count: {
          ...prev._count,
          followers: prev.isFollowing ? prev._count.followers - 1 : prev._count.followers + 1,
        },
      }))
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to update follow')
    } finally {
      setLoadingFollow(false)
    }
  }

  useEffect(() => {
    if (user && activeTab === 'followers') {
      fetchFollowers()
    } else if (user && activeTab === 'following') {
      fetchFollowing()
    }
  }, [activeTab, user?.id])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          User not found
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mb-4">
          This user doesn't exist or has been removed.
        </p>
        <Link to="/discover" className="btn-primary">
          Discover Users
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Back button for public profile view */}
      {!currentUser && (
        <Link
          to="/"
          className="inline-flex items-center text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to home
        </Link>
      )}

      {/* Profile header */}
      <div className="card p-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <img
            src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`}
            alt={user.username}
            className="w-24 h-24 rounded-full"
          />
          <div className="flex-1 text-center sm:text-left">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              {user.username}
            </h1>
            {user.bio && (
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                {user.bio}
              </p>
            )}
            <div className="flex items-center justify-center sm:justify-start gap-4 mt-3 text-sm text-gray-500 dark:text-gray-400">
              <span className="flex items-center">
                <Calendar className="w-4 h-4 mr-1" />
                Joined {new Date(user.createdAt).toLocaleDateString()}
              </span>
            </div>
            <div className="flex items-center justify-center sm:justify-start gap-6 mt-3">
              <button
                onClick={() => setActiveTab('followers')}
                className="text-sm hover:text-primary-600 dark:hover:text-primary-400"
              >
                <span className="font-bold text-gray-900 dark:text-white">
                  {user._count?.followers || 0}
                </span>{' '}
                followers
              </button>
              <button
                onClick={() => setActiveTab('following')}
                className="text-sm hover:text-primary-600 dark:hover:text-primary-400"
              >
                <span className="font-bold text-gray-900 dark:text-white">
                  {user._count?.following || 0}
                </span>{' '}
                following
              </button>
            </div>
          </div>
          {!isOwnProfile && currentUser && (
            <button
              onClick={handleFollow}
              disabled={loadingFollow}
              className={`flex items-center gap-2 px-6 py-2 rounded-lg font-medium transition-colors ${
                user.isFollowing
                  ? 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300'
                  : 'bg-primary-600 text-white hover:bg-primary-700'
              }`}
            >
              {user.isFollowing ? (
                <>
                  <UserMinus className="w-4 h-4" />
                  Unfollow
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  Follow
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 dark:border-gray-700">
        {['list', 'followers', 'following'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            {tab === 'list' ? 'Top 5' : tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === 'list' && (
        user.topFive ? (
          <TopFiveCard
            topFive={{
              ...user.topFive,
              user: {
                id: user.id,
                username: user.username,
                avatar: user.avatar,
              },
              hasLiked: user.hasLiked,
            }}
            showUser={false}
          />
        ) : (
          <div className="card p-12 text-center">
            <p className="text-gray-500 dark:text-gray-400">
              {isOwnProfile
                ? "You haven't created your Top 5 yet"
                : `${user.username} hasn't created their Top 5 yet`}
            </p>
            {isOwnProfile && (
              <Link to="/dashboard" className="btn-primary mt-4 inline-block">
                Create Your Top 5
              </Link>
            )}
          </div>
        )
      )}

      {activeTab === 'followers' && (
        <div className="space-y-4">
          {followers.length > 0 ? (
            followers.map((follower) => (
              <UserCard key={follower.id} user={follower} />
            ))
          ) : (
            <div className="card p-12 text-center">
              <Users className="w-12 h-12 mx-auto text-gray-400 mb-4" />
              <p className="text-gray-500 dark:text-gray-400">No followers yet</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'following' && (
        <div className="space-y-4">
          {following.length > 0 ? (
            following.map((followed) => (
              <UserCard key={followed.id} user={followed} />
            ))
          ) : (
            <div className="card p-12 text-center">
              <Users className="w-12 h-12 mx-auto text-gray-400 mb-4" />
              <p className="text-gray-500 dark:text-gray-400">Not following anyone yet</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
