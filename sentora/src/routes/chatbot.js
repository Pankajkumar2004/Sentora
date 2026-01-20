const express = require('express');
const router = express.Router();
const chatbotService = require('../services/chatbotService');

// Simple chat endpoint
router.post('/chat', (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }
    
    const response = chatbotService.getChatResponse(message);
    res.json({ response });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: 'Failed to process chat message' });
  }
});

module.exports = router;
