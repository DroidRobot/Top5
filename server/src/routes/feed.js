import express from 'express';
import prisma from '../utils/prisma.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get feed (top fives from followed users)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { limit = 20, offset = 0 } = req.query;

    // Get IDs of users the current user follows
    const following = await prisma.follow.findMany({
      where: { followerId: req.user.id },
      select: { followingId: true },
    });

    const followingIds = following.map((f) => f.followingId);

    if (followingIds.length === 0) {
      return res.json([]);
    }

    // Get top fives from followed users
    const topFives = await prisma.topFive.findMany({
      where: {
        userId: { in: followingIds },
        OR: [
          { visibility: 'public' },
          { visibility: 'friends' },
        ],
        artists: {
          some: {},
        },
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
        artists: {
          orderBy: { rank: 'asc' },
        },
        _count: {
          select: { likes: true },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
      take: parseInt(limit),
      skip: parseInt(offset),
    });

    // Check which ones the user has liked
    const topFiveIds = topFives.map((t) => t.id);
    const likes = await prisma.like.findMany({
      where: {
        userId: req.user.id,
        topFiveId: { in: topFiveIds },
      },
      select: { topFiveId: true },
    });
    const likedIds = new Set(likes.map((l) => l.topFiveId));

    const feedWithLikes = topFives.map((t) => ({
      ...t,
      hasLiked: likedIds.has(t.id),
    }));

    res.json(feedWithLikes);
  } catch (error) {
    console.error('Feed error:', error);
    res.status(500).json({ error: 'Failed to get feed' });
  }
});

// Get trending artists (most appeared in top 5s)
router.get('/trending', async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const artists = await prisma.artist.groupBy({
      by: ['name'],
      _count: {
        name: true,
      },
      orderBy: {
        _count: {
          name: 'desc',
        },
      },
      take: parseInt(limit),
    });

    res.json(artists.map((a) => ({
      name: a.name,
      count: a._count.name,
    })));
  } catch (error) {
    console.error('Trending error:', error);
    res.status(500).json({ error: 'Failed to get trending artists' });
  }
});

export default router;
