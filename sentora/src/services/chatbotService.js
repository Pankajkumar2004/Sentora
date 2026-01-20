const chatResponses = {
  // Greetings
  'hi': 'Hello! How can I help you today?',
  'hello': 'Hi there! How are you feeling today?',
  'hey': 'Hey! What\'s on your mind?',
  'hi there': 'Hello! How can I assist you today?',
  'greetings': 'Greetings! How can I make your day better?',
  'good morning': 'Good morning! Ready to start your day with some positive energy?',
  'good afternoon': 'Good afternoon! How has your day been so far?',
  'good evening': 'Good evening! Time to relax and reflect on your day.',
  
  // Mood-related questions
  'how to feel better': 'Here are some quick ways to feel better:\n1. Take 5 deep breaths\n2. Go for a short walk\n3. Listen to your favorite song\n4. Write down 3 things you\'re grateful for',
  'i feel sad': 'I\'m sorry to hear that. It\'s okay to feel this way. Would you like to talk about what\'s bothering you?',
  'i\'m stressed': 'I understand. Stress can be overwhelming. Try taking a few deep breaths or going for a short walk. Would you like to try a quick breathing exercise?',
  'i feel anxious': 'Anxiety can be tough. Try the 5-4-3-2-1 technique: Name 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell, and 1 you can taste.',
  'how to improve my mood': 'Here are some mood boosters:\n1. Listen to uplifting music\n2. Do a quick workout\n3. Call a friend\n4. Write in your journal\n5. Try meditation',
  'i need motivation': 'You\'ve got this! Remember why you started. Break your goal into smaller steps and celebrate small wins. What\'s one small thing you can do right now?',
  'i feel overwhelmed': 'Take it one step at a time. Try making a list and focusing on one task at a time. Would you like help prioritizing?',
  'i\'m tired': 'It sounds like you could use some rest. Remember to take breaks and listen to your body. Would you like to try a quick energy-boosting exercise?',
  'i feel happy': 'That\'s wonderful to hear! What\'s bringing you joy today?',
  'i feel grateful': 'Gratitude is such a powerful emotion! Would you like to share what you\'re grateful for today?',
  'i feel lonely': 'I\'m here for you. Remember that it\'s okay to feel this way. Would you like some suggestions for connecting with others?',
  'i feel angry': 'Anger is a natural emotion. Let\'s take a moment to breathe. Would you like to talk about what\'s bothering you?',
  'i need help': 'I\'m here to help. Could you tell me more about what you\'re struggling with?',
  'i feel stuck': 'When we feel stuck, sometimes taking one small step can help. What\'s one tiny thing you could do to move forward?',
  'i feel lost': 'It\'s okay to feel this way. Sometimes we all need to pause and reflect. What\'s one thing that usually helps you feel more grounded?',
  'i feel proud': 'That\'s amazing! Celebrating your achievements is so important. What are you proud of today?',
  'i feel nervous': 'Nervous energy is just your body preparing for something important. Try taking slow, deep breaths. Is there something specific on your mind?',
  'i feel excited': 'That\'s wonderful! What\'s got you feeling excited?',
  'i feel bored': 'Boredom can be a great opportunity for creativity! Is there something you\'ve been meaning to try or learn?',
  'i feel confused': 'It\'s okay to feel confused sometimes. Let\'s break things down. What part is most unclear to you?',
  'i feel hopeful': 'Hope is such a beautiful feeling! What are you looking forward to?',
  'i feel peaceful': 'That\'s wonderful to hear. Peace is such a precious state. What helped you find this sense of peace?',
  'i feel frustrated': 'I hear you. Frustration is tough. Would it help to take a short break and come back to this with fresh eyes?',
  'i feel inspired': 'That\'s fantastic! Inspiration is such a powerful force. What\'s sparked this feeling?',
  'i feel loved': 'That\'s beautiful! Everyone deserves to feel loved. Would you like to share what\'s making you feel this way?',
  'i feel creative': 'Creativity is flowing! What would you like to create today?',
  'i feel accomplished': 'That\'s amazing! Celebrating your achievements is so important. What did you accomplish?',
  'i feel supported': 'I\'m so glad to hear that! Having support is so valuable. What kind of support has been most helpful for you?',
  'i feel motivated': 'That\'s wonderful! Motivation can be so powerful. What\'s driving you forward right now?',
  'i feel calm': 'That\'s a beautiful state to be in. What helped you find this sense of calm?',
  'i feel energized': 'That\'s great! Energy is contagious. What are you going to do with this energy today?',
  'i feel at peace': 'That\'s such a special feeling. What\'s helping you feel this way?',
  'i feel thankful': 'Gratitude is so powerful! What are you thankful for today?',
  'i feel confident': 'That\'s amazing! Confidence looks good on you. What\'s helped build this confidence?',
  'i feel determined': 'That\'s the spirit! Determination can move mountains. What are you working towards?',
  'i feel relaxed': 'That\'s wonderful! Relaxation is so important. What\'s helping you feel this way?',
  'i feel optimistic': 'That\'s a beautiful outlook! What are you feeling hopeful about?',
  'i feel content': 'Contentment is such a peaceful state. What\'s bringing you this sense of satisfaction?',
  'i feel playful': 'That\'s wonderful! Playfulness keeps us young at heart. What would be fun for you right now?',
  'i feel curious': 'Curiosity is the spark of learning! What are you curious about today?',
  'i feel adventurous': 'That\'s exciting! Adventure makes life interesting. What kind of adventure are you seeking?',
  'i feel nostalgic': 'Nostalgia can be so bittersweet. What memories are coming up for you?',
  'i feel reflective': 'Reflection is such an important part of growth. What\'s been on your mind lately?',
  'i feel present': 'That\'s a beautiful state to be in. What\'s helping you stay in the moment?',
  'i feel connected': 'Connection is so important. What or who are you feeling connected to?',
  'i feel understood': 'That\'s such a valuable feeling. What helped you feel this way?',
  'i feel valued': 'You are valuable! I\'m so glad you\'re feeling this way. What\'s made you feel appreciated?',
  'i feel like myself': 'That\'s wonderful! Being authentically you is so important. What helps you feel most like yourself?',
  'i feel at home': 'That sense of belonging is so special. What makes you feel this way?',
  'i feel free': 'That\'s a beautiful feeling! What\'s giving you this sense of freedom?',
  'i feel alive': 'That\'s amazing! What\'s making you feel so vibrant and full of life?',
  'i feel like dancing': 'That\'s the spirit! Music and movement can be so uplifting. What song would get you moving right now?',
  'i feel like singing': 'Sing your heart out! Music is such a great way to express yourself. What song is in your heart today?',
  'i feel like writing': 'That\'s wonderful! Writing can be so therapeutic. What would you like to write about?',
  'i feel like creating': 'Creativity is calling! What would you like to create today?',
  'i feel like learning': 'That\'s a fantastic mindset! What would you like to learn about?',
  'i feel like helping': 'That\'s such a kind impulse! Helping others can be so rewarding. Who or what would you like to help with?',
  'i feel like exploring': 'Adventure awaits! What would you like to explore? It could be a place, an idea, or even a new hobby!',
  'i feel like resting': 'Rest is so important for our wellbeing. What would feel most restful for you right now?',
  
  // Gratitude
  'what are you grateful for': 'I\'m grateful for the opportunity to help you! Practicing gratitude can really improve your mood. What are you grateful for today?',
  'thank you': 'You\'re welcome! Is there anything else I can help you with today?',
  'thanks': 'You\'re welcome! 😊',
  'appreciate it': 'Happy to help! Let me know if you need anything else.',
  
  // Fallback
  'default': 'I\'m here to help you reflect on your thoughts and feelings. How are you doing today?',
  
  // Goodbyes
  'bye': 'Goodbye! Take care and come back anytime you want to chat!',
  'goodbye': 'Goodbye! Wishing you a wonderful day!',
  'see you': 'See you later! Feel free to come back whenever you need someone to talk to!',
  'take care': 'You too! Take care of yourself!',
  'have a good day': 'Thank you! I hope you have an amazing day too!',
  'talk to you later': 'Looking forward to our next chat! Take care!',
  'that\'s all for now': 'Got it! Feel free to come back anytime you want to continue our conversation!',
  'i\'m done for now': 'No problem at all! Come back whenever you feel like talking again!',
  'i need to go': 'Take care! I\'ll be here whenever you want to chat again!',
  'i have to go now': 'Thanks for stopping by! Have a great day!',
  'catch you later': 'Catch you later! Have a great one!',
  'until next time': 'Until next time! Looking forward to it!',
  'signing off': 'Take care! Come back soon!',
  'i\'m off': 'Have a great time! See you soon!',
  'i\'m leaving': 'Safe travels! Come back anytime!',
  'time to go': 'Thanks for chatting! Have a wonderful day!',
  'that\'s it for now': 'Got it! Looking forward to our next conversation!',
  'i\'ll be back': 'I\'ll be here! Take care until then!',
  'see you soon': 'See you soon! I\'ll be here when you return!'
};

function getChatResponse(message) {
  if (!message) return chatResponses['default'];
  
  const lowerMessage = message.toLowerCase().trim();
  
  // Check for exact matches first
  if (chatResponses[lowerMessage]) {
    return chatResponses[lowerMessage];
  }
  
  // Check for "I feel" or "I'm" patterns
  const feelMatch = lowerMessage.match(/i(?:'m| feel| feel like)?\s+(.+)/);
  if (feelMatch) {
    const feeling = feelMatch[1].trim();
    if (chatResponses[`i feel ${feeling}`]) {
      return chatResponses[`i feel ${feeling}`];
    }
    if (chatResponses[`i'm ${feeling}`]) {
      return chatResponses[`i'm ${feeling}`];
    }
    if (chatResponses[`i feel like ${feeling}`]) {
      return chatResponses[`i feel like ${feeling}`];
    }
  }
  
  // Check for partial matches in the message
  for (const [key, response] of Object.entries(chatResponses)) {
    if (key.length > 3 && lowerMessage.includes(key)) {
      return response;
    }
  }
  
  // Check for question patterns
  if (lowerMessage.endsWith('?')) {
    if (lowerMessage.includes('how are you')) {
      return 'I\'m just a simple bot, but I\'m here to help you! How can I assist you today?';
    }
    if (lowerMessage.includes('who are you')) {
      return 'I\'m your Sentora assistant, here to help you reflect on your thoughts and feelings. How can I help you today?';
    }
    if (lowerMessage.includes('what can you do')) {
      return 'I can help you reflect on your feelings, suggest mood boosters, and provide a listening ear. What would you like to talk about?';
    }
  }
  
  // Default response if no match found
  return chatResponses['default'];
}

module.exports = {
  getChatResponse
};
