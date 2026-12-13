import { getElasticClient }
    from '../config/elasticConnection.ts';

export const STAR_INDEX = 'stars';

export const createStarIndex = async () => {
    const client = getElasticClient();

    const exists = await client.indices.exists({
        index: STAR_INDEX
    });

    if (exists) {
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
                    fields: {
                        keyword: { type: 'keyword' }
                    }
                },

                simbad_common: {
                    type: 'text',
                    fields: {
                        keyword: { type: 'keyword' }
                    }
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
}

export const searchStars = async (
    searchTerm: string
) => {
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
                            fields: [
                                'simbad_common^4',
                                'simbad_name^3',
                                'categories'
                            ],
                            type: 'bool_prefix'
                        }
                    },
                    {
                        wildcard: {
                            gaia_id: {
                                value: `${query.replace(
                                    /[\\*?]/g, '\\$&'
                                )}*`,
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

    return result.hits.hits.map((hit) => ({
        ...hit._source,
        elasticId: hit._id
    }));
};