import { createClient } from 'redis';

const client = createClient({
	url: `redis://${process.env.REDIS_HOST}:${process.env.REDIS_PORT}`
});

client.on('error', (err) => {
	console.log('Error: Redis Client Error!', err);
});

client.on('ready', () => {
	console.log("Redis client started!");
});

export default client;