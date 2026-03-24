const { createClient } = require('redis');

let redisClient = null;
let isConnected = false;
const inMemoryStore = new Map(); // Fallback storage

// Initialize Redis
const initRedis = async () => {
  try {
    redisClient = createClient({
      url: process.env.REDIS_URL || 'redis://localhost:6379',
      socket: { reconnectStrategy: (retries) => Math.min(retries * 50, 500) }
    });

    redisClient.on('error', (err) => {
      console.warn('Redis Client Error:', err.message);
      isConnected = false;
    });

    redisClient.on('connect', () => {
      console.log('Redis Client Connected');
      isConnected = true;
    });

    await redisClient.connect();
    isConnected = true;
  } catch (error) {
    console.warn('⚠️  Redis unavailable. Using in-memory storage. Data will be lost on restart.');
    isConnected = false;
    redisClient = null;
  }
};

// Fallback methods for in-memory storage
const fallbackMethods = {
  setEx: (key, ttl, value) => {
    inMemoryStore.set(key, value);
    // Set TTL
    setTimeout(() => inMemoryStore.delete(key), ttl * 1000);
    return Promise.resolve();
  },
  get: (key) => {
    return Promise.resolve(inMemoryStore.get(key) || null);
  },
  del: (key) => {
    inMemoryStore.delete(key);
    return Promise.resolve();
  }
};

// Create proxy to handle Redis or fallback
const redisProxy = {
  setEx: async (key, ttl, value) => {
    if (isConnected && redisClient) {
      return redisClient.setEx(key, ttl, value);
    }
    return fallbackMethods.setEx(key, ttl, value);
  },
  get: async (key) => {
    if (isConnected && redisClient) {
      return redisClient.get(key);
    }
    return fallbackMethods.get(key);
  },
  del: async (key) => {
    if (isConnected && redisClient) {
      return redisClient.del(key);
    }
    return fallbackMethods.del(key);
  }
};

// Initialize on module load
initRedis();

module.exports = redisProxy;
