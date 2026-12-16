import { getElasticClient } from '../config/elasticConnection.ts';
import { closeConnection } from '../config/mongoConnection.ts';
import { indexStarsFromMongo } from '../data/elasticSearch.ts';
import * as seed from '../data/seed.ts';
import { favorites, users } from '../config/mongoCollections.ts';
import { ObjectId } from 'mongodb';
import { createClient } from 'redis';

export async function indexSeed(reset : boolean) {
    let client: ReturnType<typeof getElasticClient> | undefined;

    try {
        client = getElasticClient();
        const result = await indexStarsFromMongo(reset);
        console.log('Indexing complete:', result);
    } catch (error) {
        console.error('Indexing failed:', error);
        process.exitCode = 1;
    } finally {
        const results = await Promise.allSettled([
            ...(client ? [client.close()] : [])
        ]);
        for (const result of results) {
            if (result.status === 'rejected') {
                console.error('Connection cleanup failed:', result.reason);
                process.exitCode = 1;
            }
        }
    }
}

// Star seed
await seed.parseCsv();

// Index star seed
await indexSeed(true);

// Seed user(s)
let userCollection = await users();
if (userCollection === undefined) {
    throw `Seed: error: userCollection failed to initialize.`;
}

/* Clear out Redis cache */
const client = createClient({
	url: `redis://${process.env.REDIS_HOST}:${process.env.REDIS_PORT}`
});
await client.connect();
await client.flushAll();
await client.quit();
console.log("Flushed redis.");

await userCollection.drop();

const userList = [{
        _id: new ObjectId('6b22ddb2ae41ed03d316eeb5'),
        username: "bob123",
        email:     "bob@gmail.com",
        password:  "$2b$12$s.zFyYpUIJYokOy4qGNLm.E4FcSUD6B2eL08arvBfTnP7afler1YK",
        recentStars: [],
    }];

await userCollection.insertMany(userList);

let favoriteCollection = await favorites();
if (favoriteCollection === undefined) {
    throw `Seed: error: favoriteCollection failed to initialize.`;
}

await favoriteCollection.drop();
console.log("Clear favorite collection.");

await closeConnection();