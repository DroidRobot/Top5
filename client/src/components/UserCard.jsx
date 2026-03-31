import { Link } from 'react-router-dom'
import { useState } from 'react'
import { UserPlus, UserMinus } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function UserCard({ user, showFollowButton = true, onFollowChange }) {
  const { user: currentUser } = useAuth()
  const [following, setFollowing] = useState(user.isFollowing || false)
  const [isLoading, setIsLoading] = useState(false)

  const isOwnProfile = currentUser?.id === user.id

  async function handleFollow() {
    if (isLoading) return
    setIsLoading(true)

    try {
      if (following) {
        await api.delete(`/users/${user.id}/follow`)
        toast.success(`Unfollowed ${user.username}`)
      } else {
        await api.post(`/users/${user.id}/follow`)
        toast.success(`Following ${user.username}`)
      }
      setFollowing(!following)
      onFollowChange?.()
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to update follow')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="card p-4 flex items-center gap-4">
      <Link to={`/profile/${user.username}`}>
        <img
          src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`}
          alt={user.username}
          className="w-12 h-12 rounded-full"
        />
      </Link>
      <div className="flex-1 min-w-0">
        <Link
          to={`/profile/${user.username}`}
          className="font-medium text-gray-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400"
        >
          {user.username}
        </Link>
        {user.bio && (
          <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
            {user.bio}
          </p>
        )}
        <div className="flex gap-4 text-xs text-gray-500 dark:text-gray-400 mt-1">
          <span>{user._count?.followers || 0} followers</span>
          <span>{user._count?.following || 0} following</span>
        </div>
      </div>
      {showFollowButton && !isOwnProfile && (
        <button
          onClick={handleFollow}
          disabled={isLoading}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            following
              ? 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300'
              : 'bg-primary-600 text-white hover:bg-primary-700'
          }`}
        >
          {following ? (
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
  )
}
