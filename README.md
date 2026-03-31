# Top 5 - Share Your Favorite Musicians

A social media platform where users can create, edit, and share their top 5 musicians with friends.

## Features

- **Create Your Top 5**: Add and rank your favorite musicians with drag-and-drop reordering
- **Social Features**: Follow friends, like lists, and discover new music
- **Feed**: See updates from people you follow
- **Discover**: Browse popular lists and trending artists
- **Sharing**: Generate shareable links for your list
- **Privacy**: Control who can see your list (public, friends, private)
- **Dark Mode**: Toggle between light and dark themes
- **Responsive**: Works great on mobile and desktop

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18 + Vite |
| Styling | Tailwind CSS |
| Backend | Node.js + Express |
| Database | SQLite + Prisma ORM |
| Auth | JWT + bcrypt |

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd Top5
```

2. Install all dependencies:
```bash
npm run install:all
```

Or install manually:
```bash
# Root dependencies
npm install

# Server dependencies
cd server
npm install

# Client dependencies
cd ../client
npm install
```

3. Set up the database:
```bash
npm run db:setup
```

This will create the SQLite database and seed it with demo data.

### Running the App

Start both server and client in development mode:
```bash
npm run dev
```

Or run them separately:
```bash
# Terminal 1 - Server (runs on http://localhost:3001)
npm run dev:server

# Terminal 2 - Client (runs on http://localhost:3000)
npm run dev:client
```

### Demo Accounts

After seeding the database, you can log in with these accounts:

| Email | Password | Username |
|-------|----------|----------|
| alice@example.com | password123 | alice |
| bob@example.com | password123 | bob |
| charlie@example.com | password123 | charlie |

## Project Structure

```
Top5/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Route pages
│   │   ├── hooks/          # Custom React hooks
│   │   ├── context/        # Auth & theme context
│   │   ├── services/       # API client
│   │   └── utils/          # Helper functions
│   └── package.json
├── server/                 # Node.js backend
│   ├── src/
│   │   ├── routes/         # API routes
│   │   ├── middleware/     # Auth middleware
│   │   ├── utils/          # Prisma client
│   │   └── index.js        # Express app
│   ├── prisma/
│   │   ├── schema.prisma   # Database schema
│   │   └── seed.js         # Demo data
│   └── package.json
├── package.json            # Root scripts
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Users
- `GET /api/users/search?q=` - Search users
- `GET /api/users/:id` - Get user by ID
- `GET /api/users/username/:username` - Get user by username
- `PUT /api/users/profile` - Update profile
- `POST /api/users/:id/follow` - Follow user
- `DELETE /api/users/:id/follow` - Unfollow user
- `GET /api/users/:id/followers` - Get followers
- `GET /api/users/:id/following` - Get following

### Top Five
- `GET /api/topfive/me` - Get my list
- `PUT /api/topfive/me` - Update my list
- `GET /api/topfive/:id` - Get list by ID
- `POST /api/topfive/:id/like` - Like a list
- `DELETE /api/topfive/:id/like` - Unlike a list
- `GET /api/topfive/discover/popular` - Get popular lists
- `GET /api/topfive/discover/recent` - Get recent lists

### Feed
- `GET /api/feed` - Get activity feed
- `GET /api/feed/trending` - Get trending artists

## Database Commands

```bash
# Push schema changes to database
cd server && npx prisma db push

# Generate Prisma client
cd server && npx prisma generate

# Open Prisma Studio (GUI for database)
npm run db:studio

# Seed database with demo data
npm run db:seed
```

## Environment Variables

### Server (.env)
```
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-secret-key"
PORT=3001
```

## Screenshots

The app includes:
- Landing page with feature highlights
- Login/Register pages
- Dashboard with drag-and-drop list editor
- Profile pages with follower/following lists
- Feed showing updates from followed users
- Discover page with popular lists and trending artists
- Settings for profile and appearance

## License

MIT
