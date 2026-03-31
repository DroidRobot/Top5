import { Link } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import { Music, Users, Share2, Heart, ArrowRight, Sun, Moon } from 'lucide-react'

export default function Landing() {
  const { darkMode, toggleDarkMode } = useTheme()
  const { user } = useAuth()

  const features = [
    {
      icon: Music,
      title: 'Curate Your Top 5',
      description: 'Select and rank your all-time favorite musicians. Add notes to explain why they made your list.',
    },
    {
      icon: Share2,
      title: 'Share With Friends',
      description: 'Generate shareable links to show off your music taste. Control who can see your list.',
    },
    {
      icon: Users,
      title: 'Discover Others',
      description: 'Follow friends and discover new artists through their Top 5 lists.',
    },
    {
      icon: Heart,
      title: 'Like & Connect',
      description: 'Show appreciation for lists you love. Build a community around music.',
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <nav className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center">
              <span className="text-white font-bold text-lg">5</span>
            </div>
            <span className="ml-3 text-xl font-bold text-gray-900 dark:text-white">
              Top 5
            </span>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              {darkMode ? (
                <Sun className="w-5 h-5 text-yellow-500" />
              ) : (
                <Moon className="w-5 h-5 text-gray-600" />
              )}
            </button>
            {user ? (
              <Link to="/dashboard" className="btn-primary">
                Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white font-medium"
                >
                  Sign In
                </Link>
                <Link to="/register" className="btn-primary">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 dark:text-white mb-6">
          Share Your{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-500 to-purple-600">
            Top 5
          </span>{' '}
          Musicians
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-2xl mx-auto">
          Create, curate, and share your favorite artists with friends.
          Discover what music moves the people around you.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/register"
            className="btn-primary text-lg px-8 py-3 flex items-center justify-center gap-2"
          >
            Create Your List
            <ArrowRight className="w-5 h-5" />
          </Link>
          <Link
            to="/discover"
            className="btn-secondary text-lg px-8 py-3"
          >
            Explore Lists
          </Link>
        </div>

        {/* Preview Card */}
        <div className="mt-16 max-w-md mx-auto">
          <div className="card p-6 text-left animate-fade-in">
            <div className="flex items-center mb-4">
              <img
                src="https://api.dicebear.com/7.x/avataaars/svg?seed=demo"
                alt="Demo"
                className="w-10 h-10 rounded-full"
              />
              <div className="ml-3">
                <p className="font-medium text-gray-900 dark:text-white">musiclover</p>
                <p className="text-xs text-gray-500">Just now</p>
              </div>
            </div>
            <div className="space-y-2">
              {['Taylor Swift', 'Kendrick Lamar', 'Beyoncé', 'The Beatles', 'Radiohead'].map(
                (artist, i) => (
                  <div
                    key={artist}
                    className="flex items-center p-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                  >
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-white font-bold text-xs rank-${i + 1}`}
                    >
                      {i + 1}
                    </div>
                    <span className="ml-3 text-sm font-medium text-gray-900 dark:text-white">
                      {artist}
                    </span>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-4 py-20">
        <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-12">
          Everything You Need
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="card p-6 text-center hover:shadow-lg transition-shadow"
            >
              <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary-100 to-purple-100 dark:from-primary-900/50 dark:to-purple-900/50 flex items-center justify-center">
                <feature.icon className="w-7 h-7 text-primary-600 dark:text-primary-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                {feature.title}
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 py-20">
        <div className="card p-12 text-center bg-gradient-to-r from-primary-500 to-purple-600">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Share Your Taste?
          </h2>
          <p className="text-primary-100 mb-8 max-w-xl mx-auto">
            Join thousands of music lovers sharing their favorite artists.
            Create your Top 5 in minutes.
          </p>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 px-8 py-3 bg-white text-primary-600 font-medium rounded-lg hover:bg-primary-50 transition-colors"
          >
            Get Started Free
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-8 border-t border-gray-200 dark:border-gray-700">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center">
              <span className="text-white font-bold text-sm">5</span>
            </div>
            <span className="ml-2 font-bold text-gray-900 dark:text-white">
              Top 5
            </span>
          </div>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Share your favorite musicians with the world
          </p>
        </div>
      </footer>
    </div>
  )
}
