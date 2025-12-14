const express = require('express');
const router = express.Router();
const Subscriber = require('../models/Subscriber');
const crypto = require('crypto');
const { sendVerificationEmail } = require('../utils/emailService');

// Subscribe
router.post('/', async (req, res) => {
  try {
    const { email, name } = req.body;
    
    let subscriber = await Subscriber.findOne({ email });
    
    if (subscriber) {
      if (subscriber.verified && subscriber.isActive) {
        return res.status(400).json({ error: 'Already subscribed' });
      }
      // Reactivate if previously unsubscribed
      subscriber.isActive = true;
      subscriber.name = name || subscriber.name;
    } else {
      const verificationToken = crypto.randomBytes(32).toString('hex');
      subscriber = new Subscriber({
        email,
        name,
        verificationToken
      });
    }
    
    await subscriber.save();
    
    // Send verification email
    await sendVerificationEmail(subscriber);
    
    res.status(201).json({ 
      message: 'Please check your email to verify your subscription' 
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Verify subscription
router.get('/verify/:token', async (req, res) => {
  try {
    const subscriber = await Subscriber.findOne({ 
      verificationToken: req.params.token 
    });
    
    if (!subscriber) {
      return res.status(404).json({ error: 'Invalid verification token' });
    }
    
    subscriber.verified = true;
    subscriber.verificationToken = undefined;
    await subscriber.save();
    
    res.json({ message: 'Subscription verified successfully!' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Unsubscribe
router.get('/unsubscribe/:token', async (req, res) => {
  try {
    const subscriber = await Subscriber.findOne({ 
      unsubscribeToken: req.params.token 
    });
    
    if (!subscriber) {
      return res.status(404).json({ error: 'Invalid unsubscribe token' });
    }
    
    subscriber.isActive = false;
    await subscriber.save();
    
    res.json({ message: 'Successfully unsubscribed' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get subscriber count (public)
router.get('/count', async (req, res) => {
  try {
    const count = await Subscriber.countDocuments({ 
      verified: true, 
      isActive: true 
    });
    res.json({ count });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
