import { Client } from '@elastic/elasticsearch';
import fs from 'node:fs';

let client: Client | undefined;

export const getElasticClient = (): Client => {
    if (client) {
        return client;
    }

    const node = process.env.ELASTIC_URL
        || 'https://es01:9200';

    const apiKeyFile = process.env.ELASTIC_API_KEY_FILE;
    const caFile = process.env.ELASTIC_CA_FILE;

    if (!apiKeyFile || !caFile) {
        throw new Error(
            'Elasticsearch configuration is missing.'
        );
    }

    const apiKey = fs.readFileSync(
        apiKeyFile,
        'utf8'
    ).trim();

    client = new Client({
        node,
        auth: {
            apiKey
        },
        tls: {
            ca: fs.readFileSync(caFile),
            rejectUnauthorized: true
        }
    });

    return client;
};