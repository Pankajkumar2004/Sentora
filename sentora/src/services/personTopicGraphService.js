// Person-Topic Graph - AI-generated memory graph
const path = require('path');
const fs = require('fs');

const DATA_FILE = path.join(__dirname, '..', '..', 'data', 'entries.json');

function readDb() {
  if (!fs.existsSync(DATA_FILE)) return [];
  const raw = fs.readFileSync(DATA_FILE, 'utf8');
  try { return JSON.parse(raw || '[]'); } catch { return []; }
}

function extractPeople(text) {
  const people = [];
  const commonNames = ['john', 'jane', 'mike', 'sarah', 'david', 'emily', 'chris', 'lisa'];
  const relationships = ['mom', 'dad', 'wife', 'husband', 'partner', 'friend', 'boss', 'colleague', 'teacher'];
  
  const lower = text.toLowerCase();
  const words = lower.split(/\s+/);
  
  // Extract capitalized words (likely names)
  const capitalized = text.match(/\b[A-Z][a-z]+\b/g) || [];
  capitalized.forEach(name => {
    if (name.length > 2 && !people.includes(name.toLowerCase())) {
      people.push(name.toLowerCase());
    }
  });
  
  // Extract relationship words
  relationships.forEach(rel => {
    if (lower.includes(rel) && !people.includes(rel)) {
      people.push(rel);
    }
  });
  
  return [...new Set(people)];
}

function extractTopics(text) {
  const topicKeywords = {
    work: ['work', 'office', 'meeting', 'deadline', 'project', 'boss', 'colleague', 'job'],
    family: ['family', 'mom', 'dad', 'parents', 'wife', 'husband', 'kids', 'children', 'son', 'daughter'],
    health: ['health', 'exercise', 'gym', 'doctor', 'diet', 'fitness', 'illness', 'pain'],
    study: ['study', 'exam', 'school', 'course', 'learn', 'homework', 'class'],
    friends: ['friend', 'friends', 'party', 'hangout', 'social'],
    hobbies: ['hobby', 'music', 'reading', 'game', 'sport', 'travel'],
    finance: ['money', 'budget', 'expense', 'salary', 'payment', 'bill']
  };
  
  const lower = text.toLowerCase();
  const found = [];
  
  Object.entries(topicKeywords).forEach(([topic, keywords]) => {
    if (keywords.some(kw => lower.includes(kw))) {
      found.push(topic);
    }
  });
  
  return found;
}

function calculateEmotionalWeight(emotions) {
  if (!emotions || emotions.length === 0) return 0;
  
  const weights = {
    happy: 3,
    sad: -2,
    anxious: -2,
    stressed: -2,
    angry: -3,
    calm: 2,
    grateful: 3,
    hopeful: 2
  };
  
  const total = emotions.reduce((sum, e) => sum + (weights[e] || 0), 0);
  return total / emotions.length;
}

function buildGraph(entries) {
  const nodes = new Map(); // nodeId -> { id, type, label, weight }
  const edges = new Map(); // edgeKey -> { source, target, weight, count }
  
  entries.forEach(entry => {
    const text = entry.metadata?.transcript || '';
    const emotions = entry.metadata?.emotions || [];
    const emotionalWeight = calculateEmotionalWeight(emotions);
    
    const people = extractPeople(text);
    const topics = extractTopics(text);
    
    // Add people nodes
    people.forEach(person => {
      const nodeId = `person_${person}`;
      if (!nodes.has(nodeId)) {
        nodes.set(nodeId, {
          id: nodeId,
          type: 'person',
          label: person.charAt(0).toUpperCase() + person.slice(1),
          weight: 0,
          count: 0
        });
      }
      const node = nodes.get(nodeId);
      node.weight += emotionalWeight;
      node.count += 1;
    });
    
    // Add topic nodes
    topics.forEach(topic => {
      const nodeId = `topic_${topic}`;
      if (!nodes.has(nodeId)) {
        nodes.set(nodeId, {
          id: nodeId,
          type: 'topic',
          label: topic.charAt(0).toUpperCase() + topic.slice(1),
          weight: 0,
          count: 0
        });
      }
      const node = nodes.get(nodeId);
      node.weight += emotionalWeight;
      node.count += 1;
    });
    
    // Create edges between people and topics
    people.forEach(person => {
      topics.forEach(topic => {
        const edgeKey = `person_${person}_topic_${topic}`;
        if (!edges.has(edgeKey)) {
          edges.set(edgeKey, {
            source: `person_${person}`,
            target: `topic_${topic}`,
            weight: 0,
            count: 0
          });
        }
        const edge = edges.get(edgeKey);
        edge.weight += emotionalWeight;
        edge.count += 1;
      });
    });
  });
  
  // Normalize weights
  nodes.forEach(node => {
    if (node.count > 0) {
      node.weight = node.weight / node.count;
    }
  });
  
  edges.forEach(edge => {
    if (edge.count > 0) {
      edge.weight = edge.weight / edge.count;
    }
  });
  
  return {
    nodes: Array.from(nodes.values()),
    edges: Array.from(edges.values())
  };
}

exports.getPersonTopicGraph = () => {
  const entries = readDb();
  const graph = buildGraph(entries);
  
  // Generate insights
  const insights = [];
  
  // Find strongest connections
  const sortedEdges = [...graph.edges].sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight));
  sortedEdges.slice(0, 5).forEach(edge => {
    const sourceNode = graph.nodes.find(n => n.id === edge.source);
    const targetNode = graph.nodes.find(n => n.id === edge.target);
    if (sourceNode && targetNode) {
      const strength = Math.abs(edge.weight) > 1 ? 'strong' : Math.abs(edge.weight) > 0.5 ? 'moderate' : 'weak';
      const emotion = edge.weight > 0 ? 'positive' : 'negative';
      insights.push({
        connection: `${sourceNode.label} → ${targetNode.label}`,
        strength,
        emotion,
        weight: edge.weight.toFixed(2)
      });
    }
  });
  
  return {
    graph,
    insights
  };
};


