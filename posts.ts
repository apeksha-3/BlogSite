import express, { Request, Response } from 'express';
import { prisma } from './prisma';
import { authenticate, optionalAuthenticate } from '../middleware/auth';

const router = express.Router();

/**
 * GET /api/posts
 * Get all published posts (public)
 * Optional: filter by author_id
 */
router.get('/', optionalAuthenticate, async (req: Request, res: Response) => {
  try {
    const { author_id, include_drafts } = req.query;

    // Build where clause
    const where: any = {};
    
    if (author_id) {
      where.author_id = author_id as string;
      
      // Only show drafts if requesting own posts and authenticated
      if (include_drafts === 'true' && req.user?.userId === author_id) {
        // No published filter - show all posts
      } else {
        where.published = true;
      }
    } else {
      // Public feed - only published posts
      where.published = true;
    }

    const posts = await prisma.post.findMany({
      where,
      include: {
        author: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
      },
      orderBy: {
        created_at: 'desc',
      },
    });

    res.json({ posts });
  } catch (error) {
    console.error('Get posts error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * GET /api/posts/:id
 * Get a single post by ID
 */
router.get('/:id', optionalAuthenticate, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const post = await prisma.post.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
      },
    });

    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    // Check if user can view unpublished post
    if (!post.published && post.author_id !== req.user?.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({ post });
  } catch (error) {
    console.error('Get post error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * POST /api/posts
 * Create a new post (requires authentication)
 */
router.post('/', authenticate, async (req: Request, res: Response) => {
  try {
    const { title, content, published } = req.body;

    // Validation
    if (!title || !content) {
      return res.status(400).json({
        error: 'Title and content are required',
      });
    }

    const post = await prisma.post.create({
      data: {
        title,
        content,
        published: published || false,
        author_id: req.user!.userId,
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
      },
    });

    res.status(201).json({
      message: 'Post created successfully',
      post,
    });
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * PUT /api/posts/:id
 * Update a post (requires authentication and ownership)
 */
router.put('/:id', authenticate, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { title, content, published } = req.body;

    // Check if post exists and user owns it
    const existingPost = await prisma.post.findUnique({
      where: { id },
    });

    if (!existingPost) {
      return res.status(404).json({ error: 'Post not found' });
    }

    if (existingPost.author_id !== req.user!.userId) {
      return res.status(403).json({ error: 'You can only edit your own posts' });
    }

    // Update post
    const post = await prisma.post.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(content && { content }),
        ...(typeof published === 'boolean' && { published }),
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
      },
    });

    res.json({
      message: 'Post updated successfully',
      post,
    });
  } catch (error) {
    console.error('Update post error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * DELETE /api/posts/:id
 * Delete a post (requires authentication and ownership)
 */
router.delete('/:id', authenticate, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Check if post exists and user owns it
    const existingPost = await prisma.post.findUnique({
      where: { id },
    });

    if (!existingPost) {
      return res.status(404).json({ error: 'Post not found' });
    }

    if (existingPost.author_id !== req.user!.userId) {
      return res.status(403).json({ error: 'You can only delete your own posts' });
    }

    await prisma.post.delete({
      where: { id },
    });

    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    console.error('Delete post error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
