import { getElasticClient } from '../config/elasticConnection.ts';
import { stars } from '../config/mongoCollections.ts';

export const STAR_INDEX = 'stars';

export const createStarIndex = async () => {
    const client = getElasticClient();

    if (await client.indices.exists({ index: STAR_INDEX })) {
        return;
    }

    await client.indices.create({
        index: STAR_INDEX,
        mappings: {
            properties: {
                mongoId: { type: 'keyword' },
                gaia_id: { type: 'keyword' },
                id_2mass: { type: 'keyword' },
                simbad_name: {
                    type: 'text',
                    fields: { keyword: { type: 'keyword' } }
                },
                simbad_common: {
                    type: 'text',
                    fields: { keyword: { type: 'keyword' } }
                },
                simbad_spt: { type: 'keyword' },
                categories: { type: 'text' },
                simbad_xmatch: { type: 'keyword' },
                flythrucode: { type: 'keyword' },
                x: { type: 'double' },
                y: { type: 'double' },
                z: { type: 'double' },
                xg: { type: 'double' },
                yg: { type: 'double' },
                zg: { type: 'double' },
                g: { type: 'double' },
                m: { type: 'double' },
                b_r: { type: 'double' },
                d: { type: 'double' }
            }
        }
    });

    console.log('Elasticsearch star index created.');
};

// Resetting the star index when the MongoDB data has been reseeded. 
export const resetStarIndex = async () => {
    const client = getElasticClient();

    if (await client.indices.exists({ index: STAR_INDEX })) {
        await client.indices.delete({ index: STAR_INDEX });
        console.log('Deleted existing Elasticsearch star index.');
    }

    await createStarIndex();
};

export const searchStars = async (searchTerm: string) => {
    const query = searchTerm.trim();

    if (!query || query.length > 200) {
        throw new Error('Invalid search term.');
    }

    const client = getElasticClient();

    const result = await client.search({
        index: STAR_INDEX,
        size: 10,
        query: {
            bool: {
                should: [
                    {
                        multi_match: {
                            query,
                            fields: ['simbad_common^4', 'simbad_name^3', 'categories'],
                            type: 'bool_prefix'
                        }
                    },
                    {
                        wildcard: {
                            gaia_id: {
                                value: query.replace(/[\\*?]/g, '\\$&') + '*',
                                case_insensitive: true
                            }
                        }
                    },
                    {
                        term: {
                            gaia_id: {
                                value: `Gaia EDR3 ${query}`,
                                boost: 5
                            }
                        }
                    },
                    {
                        term: {
                            simbad_spt: {
                                value: query,
                                case_insensitive: true
                            }
                        }
                    }
                ],
                minimum_should_match: 1
            }
        }
    });

    return result.hits.hits.map(hit => ({
        ...(hit._source as Record<string, unknown>),
        elasticId: hit._id
    }));
};

// Only index the supported star fields. The MongoDB ID is the shared ID.
const textFields = [
    'gaia_id', 'id_2mass', 'simbad_name', 'simbad_common',
    'simbad_spt', 'categories', 'simbad_xmatch', 'flythrucode'
] as const;

const numericFields = [
    'x', 'y', 'z', 'xg', 'yg', 'zg', 'g', 'm', 'b_r', 'd'
] as const;

const normalizeNumber = (value: unknown): number | null => {
    if (typeof value !== 'number' && typeof value !== 'string') {
        return null;
    }
    if (typeof value === 'string' && value.trim() === '') {
        return null;
    }
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
};

const normalizeText = (value: unknown): string | null => {
    if (typeof value === 'string') {
        return value.trim() || null;
    }
    return null;
};

export const indexStarsFromMongo = async (reset = false) => {
    const client = getElasticClient();
    const collection = await stars();

    if (!collection) {
        throw new Error('MongoDB stars collection unavailable.');
    }

    //if reset is true delete the existing index and create a new one
    if (reset) {
        if (await collection.countDocuments({}) === 0) {
            throw new Error('Cannot rebuild the index from an empty stars collection.');
        }

        await resetStarIndex();
    } else {
        await createStarIndex();
    }

    const batchSize = 1000;
    const cursor = collection.find({}).batchSize(batchSize);
    let operations: Record<string, unknown>[] = [];
    let indexed = 0;

    const flush = async () => {
        if (operations.length === 0) return;

        const result = await client.bulk({ operations });
        if (result.errors) {
            const failures = result.items.filter(item => item.index?.error);
            console.error('Bulk indexing failures:', failures.slice(0, 5));
            throw new Error('Bulk indexing failed; rerun after correcting errors.');
        }

        indexed += operations.length / 2;
        operations = [];
        console.log(`Indexed ${indexed} stars.`);
    };

    try {
        for await (const star of cursor) {
            const mongoId = star._id.toString();
            const document: Record<string, unknown> = { mongoId };

            for (const field of textFields) {
                document[field] = normalizeText(star[field]);
            }
            for (const field of numericFields) {
                document[field] = normalizeNumber(star[field]);
            }

            operations.push({
                index: { _index: STAR_INDEX, _id: mongoId }
            }, document);

            if (operations.length >= batchSize * 2) {
                await flush();
            }
        }
        await flush();
    } finally {
        await cursor.close();
    }

    await client.indices.refresh({ index: STAR_INDEX });

    if (indexed === 0) {
        console.warn('No stars found in MongoDB. Seed MongoDB before indexing real data.');
    }

    return { indexed };
};
