/*
 * Populates the Elasticsearch star index using the stars collection
 * in MongoDB. Runs after the star data has been seeded
 */
import { indexStarsFromMongo } from '../data/elasticSearch.ts';
import { closeConnection } from '../config/mongoConnection.ts';
import { getElasticClient } from '../config/elasticConnection.ts';

let client: ReturnType<typeof getElasticClient> | undefined;

try {
    client = getElasticClient();
    const reset = process.argv.includes('--reset');
    const result = await indexStarsFromMongo(reset);
    console.log('Indexing complete:', result);
} catch (error) {
    console.error('Indexing failed:', error);
    process.exitCode = 1;
} finally {
    const results = await Promise.allSettled([
        closeConnection(),
        ...(client ? [client.close()] : [])
    ]);
    for (const result of results) {
        if (result.status === 'rejected') {
            console.error('Connection cleanup failed:', result.reason);
            process.exitCode = 1;
        }
    }
}
