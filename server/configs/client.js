const dotenv = require('dotenv')
const { createClient } = require('redis')

dotenv.config();

// Small in-memory stand-in for the Redis commands this app uses,
// so the server runs locally without a Redis server.
function createMemoryClient() {
    const store = new Map();
    const list = (key) => { if (!Array.isArray(store.get(key))) store.set(key, []); return store.get(key); };
    const api = {
        async get(key) { const v = store.get(key); return v === undefined || Array.isArray(v) ? null : v; },
        async set(key, value) { store.set(key, String(value)); return 'OK'; },
        async del(key) { return store.delete(key) ? 1 : 0; },
        async lPush(key, ...values) { const l = list(key); l.unshift(...values.flat().reverse()); return l.length; },
        async lRange(key, start, stop) { const l = list(key); return l.slice(start, stop === -1 ? undefined : stop + 1); },
        async lRem(key, count, value) {
            const l = list(key); const before = l.length;
            store.set(key, l.filter((v) => v !== value)); return before - store.get(key).length;
        },
        on() { return api; },
    };
    return api;
}

let client;
if (process.env.REDIS_HOST) {
    client = createClient({
        password: process.env.REDIS_PASSWORD,
        socket: {
            host: process.env.REDIS_HOST,
            port: process.env.REDIS_PORT
        }
    });
    client.on('error', (err) => console.error('Redis Client Error', err));
    client.connect();
} else {
    console.warn("REDIS_HOST not set: using an in-memory cache instead of Redis.");
    client = createMemoryClient();
}

module.exports = client;
