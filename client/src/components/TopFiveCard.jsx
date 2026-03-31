import { Heart, Share2, User } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useState } from 'react'
import toast from 'react-hot-toast'
import api from '../services/api'

export default function TopFiveCard({ topFive, showUser = true, onLikeChange }) {
  const [liked, setLiked] = useState(topFive.hasLiked || false)
  const [likeCount, setLikeCount] = useState(topFive._count?.likes || 0)
  const [isLiking, setIsLiking] = useState(false)

  async function handleLike() {
    if (isLiking) return
    setIsLiking(true)

    try {
      if (liked) {
        await api.delete(`/topfive/${topFive.id}/like`)
        setLikeCount(prev => prev - 1)
      } else {
        await api.post(`/topfive/${topFive.id}/like`)
        setLikeCount(prev => prev + 1)
      }
      setLiked(!liked)
      onLikeChange?.()
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to update like')
    } finally {
      setIsLiking(false)
    }
  }

  function handleShare() {
    const url = `${window.location.origin}/share/${topFive.id}`
    navigator.clipboard.writeText(url)
    toast.success('Link copied to clipboard!')
  }

  const rankColors = [
    'from-yellow-400 to-yellow-600',
    'from-gray-300 to-gray-500',
    'from-amber-600 to-amber-800',
    'from-primary-400 to-primary-600',
    'from-purple-400 to-purple-600',
  ]

  return (
    <div className="card p-6 animate-fade-in">
      {/* User header */}
      {showUser && topFive.user && (
        <Link
          to={`/profile/${topFive.user.username}`}
          className="flex items-center mb-4 hover:opacity-80 transition-opacity"
        >
          <img
            src={topFive.user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${topFive.user.username}`}
            alt={topFive.user.username}
            className="w-10 h-10 rounded-full"
          />
          <div className="ml-3">
            <p className="font-medium text-gray-900 dark:text-white">
              {topFive.user.username}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Updated {new Date(topFive.updatedAt).toLocaleDateString()}
            </p>
          </div>
        </Link>
      )}

      {/* Artists list */}
      <div className="space-y-3">
        {topFive.artists?.map((artist, index) => (
          <div
            key={artist.id}
            className="flex items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg animate-slide-up"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div
              className={`w-8 h-8 rounded-full bg-gradient-to-br ${rankColors[artist.rank - 1]} flex items-center justify-center text-white font-bold text-sm`}
            >
              {artist.rank}
            </div>
            {artist.imageUrl ? (
              <img
                src={artist.imageUrl}
                alt={artist.name}
                className="w-12 h-12 rounded-lg object-cover ml-3"
              />
            ) : (
              <div className="w-12 h-12 rounded-lg bg-gray-200 dark:bg-gray-600 ml-3 flex items-center justify-center">
                <User className="w-6 h-6 text-gray-400" />
              </div>
            )}
            <div className="ml-3 flex-1 min-w-0">
              <p className="font-medium text-gray-900 dark:text-white truncate">
                {artist.name}
              </p>
              {artist.note && (
                <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                  {artist.note}
                </p>
              )}
            </div>
          </div>
        ))}

        {(!topFive.artists || topFive.artists.length === 0) && (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            No artists added yet
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
        <button
          onClick={handleLike}
          disabled={isLiking}
          className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
            liked
              ? 'text-red-500 bg-red-50 dark:bg-red-900/20'
              : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700'
          }`}
        >
          <Heart className={`w-5 h-5 ${liked ? 'fill-current' : ''}`} />
          <span>{likeCount}</span>
        </button>
        <button
          onClick={handleShare}
          className="flex items-center space-x-2 px-3 py-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          <Share2 className="w-5 h-5" />
          <span>Share</span>
        </button>
      </div>
    </div>
  )
}
