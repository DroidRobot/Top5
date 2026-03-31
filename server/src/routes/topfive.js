import express from 'express';
import { body, validationResult } from 'express-validator';
import prisma from '../utils/prisma.js';
import { authenticateToken, optionalAuth } from '../middleware/auth.js';

const router = express.Router();

// Get current user's top five
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const topFive = await prisma.topFive.findUnique({
      where: { userId: req.user.id },
      include: {
        artists: {
          orderBy: { rank: 'asc' },
        },
        _count: {
          select: { likes: true },
        },
      },
    });

    res.json(topFive);
  } catch (error) {
    console.error('Get my top five error:', error);
    res.status(500).json({ error: 'Failed to get top five' });
  }
});

// Create or update top five
router.put('/me', authenticateToken, [
  body('visibility').optional().isIn(['public', 'private', 'friends']),
  body('artists').isArray({ min: 0, max: 5 }),
  body('artists.*.name').notEmpty().trim(),
  body('artists.*.rank').isInt({ min: 1, max: 5 }),
  body('artists.*.imageUrl').optional({ nullable: true }).isURL().or(body('artists.*.imageUrl').equals('')),
  body('artists.*.note').optional({ nullable: true }).isLength({ max: 200 }),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { visibility = 'public', artists } = req.body;

    // Validate unique ranks
    const ranks = artists.map((a) => a.rank);
    if (new Set(ranks).size !== ranks.length) {
      return res.status(400).json({ error: 'Each artist must have a unique rank' });
    }

    // Use transaction to update top five
    const topFive = await prisma.$transaction(async (tx) => {
      // Get or create top five
      let existing = await tx.topFive.findUnique({
        where: { userId: req.user.id },
      });

      if (existing) {
        // Delete existing artists
        await tx.artist.deleteMany({
          where: { topFiveId: existing.id },
        });

        // Update top five
        existing = await tx.topFive.update({
          where: { id: existing.id },
          data: { visibility },
        });
      } else {
        // Create top five
        existing = await tx.topFive.create({
          data: {
            userId: req.user.id,
            visibility,
          },
        });
      }

      // Create artists
      if (artists.length > 0) {
        await tx.artist.createMany({
          data: artists.map((a) => ({
            name: a.name,
            imageUrl: a.imageUrl || null,
            note: a.note || null,
            rank: a.rank,
            topFiveId: existing.id,
          })),
        });
      }

      // Return updated top five with artists
      return await tx.topFive.findUnique({
        where: { id: existing.id },
        include: {
          artists: {
            orderBy: { rank: 'asc' },
          },
          _count: {
            select: { likes: true },
          },
        },
      });
    });

    res.json(topFive);
  } catch (error) {
    console.error('Update top five error:', error);
    res.status(500).json({ error: 'Failed to update top five' });
  }
});

// Get top five by ID
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const { id } = req.params;

    const topFive = await prisma.topFive.findUnique({
      where: { id },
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
    });

    if (!topFive) {
      return res.status(404).json({ error: 'Top five not found' });
    }

    // Check visibility
    let isFollowing = false;
    let hasLiked = false;

    if (req.user) {
      const follow = await prisma.follow.findUnique({
        where: {
          followerId_followingId: {
            followerId: req.user.id,
            followingId: topFive.userId,
          },
        },
      });
      isFollowing = !!follow;

      const like = await prisma.like.findUnique({
        where: {
          userId_topFiveId: {
            userId: req.user.id,
            topFiveId: id,
          },
        },
      });
      hasLiked = !!like;
    }

    const canView =
      topFive.visibility === 'public' ||
      (req.user && req.user.id === topFive.userId) ||
      (topFive.visibility === 'friends' && isFollowing);

    if (!canView) {
      return res.status(403).json({ error: 'This list is private' });
    }

    res.json({ ...topFive, isFollowing, hasLiked });
  } catch (error) {
    console.error('Get top five error:', error);
    res.status(500).json({ error: 'Failed to get top five' });
  }
});

// Like a top five
router.post('/:id/like', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if top five exists
    const topFive = await prisma.topFive.findUnique({
      where: { id },
    });

    if (!topFive) {
      return res.status(404).json({ error: 'Top five not found' });
    }

    // Check if already liked
    const existingLike = await prisma.like.findUnique({
      where: {
        userId_topFiveId: {
          userId: req.user.id,
          topFiveId: id,
        },
      },
    });

    if (existingLike) {
      return res.status(400).json({ error: 'Already liked this list' });
    }

    await prisma.like.create({
      data: {
        userId: req.user.id,
        topFiveId: id,
      },
    });

    const likeCount = await prisma.like.count({
      where: { topFiveId: id },
    });

    res.json({ message: 'Successfully liked', likeCount });
  } catch (error) {
    console.error('Like error:', error);
    res.status(500).json({ error: 'Failed to like' });
  }
});

// Unlike a top five
router.delete('/:id/like', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.like.delete({
      where: {
        userId_topFiveId: {
          userId: req.user.id,
          topFiveId: id,
        },
      },
    });

    const likeCount = await prisma.like.count({
      where: { topFiveId: id },
    });

    res.json({ message: 'Successfully unliked', likeCount });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(400).json({ error: 'Not liked this list' });
    }
    console.error('Unlike error:', error);
    res.status(500).json({ error: 'Failed to unlike' });
  }
});

// Discover - Get popular top fives
router.get('/discover/popular', optionalAuth, async (req, res) => {
  try {
    const { limit = 20, offset = 0 } = req.query;

    const topFives = await prisma.topFive.findMany({
      where: {
        visibility: 'public',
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
        likes: {
          _count: 'desc',
        },
      },
      take: parseInt(limit),
      skip: parseInt(offset),
    });

    res.json(topFives);
  } catch (error) {
    console.error('Discover error:', error);
    res.status(500).json({ error: 'Failed to get popular lists' });
  }
});

// Get recent top fives
router.get('/discover/recent', optionalAuth, async (req, res) => {
  try {
    const { limit = 20, offset = 0 } = req.query;

    const topFives = await prisma.topFive.findMany({
      where: {
        visibility: 'public',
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

    res.json(topFives);
  } catch (error) {
    console.error('Recent error:', error);
    res.status(500).json({ error: 'Failed to get recent lists' });
  }
});

export default router;
