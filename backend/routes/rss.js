const express = require('express');
const router = express.Router();
const RSS = require('rss');
const Post = require('../models/Post');

// Generate RSS feed
router.get('/', async (req, res) => {
  try {
    const feed = new RSS({
      title: 'The Nullable Byte',
      description: 'Thoughts, tutorials, and insights from NullableNinja',
      feed_url: `${process.env.FRONTEND_URL}/api/rss`,
      site_url: process.env.FRONTEND_URL,
      language: 'en',
      pubDate: new Date(),
      ttl: 60
    });
    
    const posts = await Post.find({ status: 'published' })
      .sort({ publishedAt: -1 })
      .limit(50)
      .populate('author', 'name');
    
    posts.forEach(post => {
      feed.item({
        title: post.title,
        description: post.excerpt || post.content.substring(0, 300),
        url: `${process.env.FRONTEND_URL}/blog/${post.slug}`,
        author: post.author.name,
        date: post.publishedAt,
        categories: post.tags
      });
    });
    
    res.type('application/rss+xml');
    res.send(feed.xml());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
