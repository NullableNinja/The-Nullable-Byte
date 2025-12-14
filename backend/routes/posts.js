const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const { auth } = require('../middleware/auth');
const slugify = require('slugify');
const { notifySubscribers } = require('../utils/emailService');

// Get all published posts (public)
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, tag, category, search } = req.query;
    const query = { status: 'published' };
    
    if (tag) query.tags = tag;
    if (category) query.category = category;
    if (search) {
      query.$text = { $search: search };
    }
    
    const posts = await Post.find(query)
      .populate('author', 'name avatar bio')
      .sort({ publishedAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('-content'); // Don't send full content in list
    
    const count = await Post.countDocuments(query);
    
    res.json({
      posts,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single post by slug (public)
router.get('/slug/:slug', async (req, res) => {
  try {
    const post = await Post.findOne({ 
      slug: req.params.slug,
      status: 'published'
    }).populate('author', 'name avatar bio');
    
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }
    
    // Increment views
    post.views += 1;
    await post.save();
    
    res.json(post);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all posts (admin/author - includes drafts)
router.get('/admin/all', auth, async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const query = {};
    
    // Authors can only see their own posts, admins see all
    if (req.user.role === 'author') {
      query.author = req.user._id;
    }
    
    if (status) query.status = status;
    
    const posts = await Post.find(query)
      .populate('author', 'name avatar')
      .sort({ updatedAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const count = await Post.countDocuments(query);
    
    res.json({
      posts,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single post by ID (admin/author)
router.get('/admin/:id', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('author', 'name avatar bio');
    
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }
    
    // Check permissions
    if (req.user.role === 'author' && post.author._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    res.json(post);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create post
router.post('/', auth, async (req, res) => {
  try {
    const postData = {
      ...req.body,
      author: req.user._id,
      slug: slugify(req.body.title, { lower: true, strict: true })
    };
    
    // Ensure unique slug
    let slug = postData.slug;
    let counter = 1;
    while (await Post.findOne({ slug })) {
      slug = `${postData.slug}-${counter}`;
      counter++;
    }
    postData.slug = slug;
    
    const post = new Post(postData);
    await post.save();
    
    // If publishing, notify subscribers
    if (post.status === 'published') {
      await notifySubscribers(post);
    }
    
    res.status(201).json(post);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Update post
router.patch('/:id', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }
    
    // Check permissions
    if (req.user.role === 'author' && post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const wasPublished = post.status === 'published';
    
    // Update slug if title changed
    if (req.body.title && req.body.title !== post.title) {
      let slug = slugify(req.body.title, { lower: true, strict: true });
      let counter = 1;
      while (await Post.findOne({ slug, _id: { $ne: post._id } })) {
        slug = `${slugify(req.body.title, { lower: true, strict: true })}-${counter}`;
        counter++;
      }
      req.body.slug = slug;
    }
    
    Object.assign(post, req.body);
    await post.save();
    
    // Notify subscribers if newly published
    if (!wasPublished && post.status === 'published') {
      await notifySubscribers(post);
    }
    
    res.json(post);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Delete post
router.delete('/:id', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }
    
    // Check permissions
    if (req.user.role === 'author' && post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    await post.deleteOne();
    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get tags and categories (public)
router.get('/meta/tags', async (req, res) => {
  try {
    const tags = await Post.distinct('tags', { status: 'published' });
    const categories = await Post.distinct('category', { status: 'published' });
    res.json({ tags, categories });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
