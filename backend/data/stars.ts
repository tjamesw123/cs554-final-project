
// parse the csv in chunks
// for each object map their coords, 
// insert chunk into database
// 
import {users, stars} from '../config/mongoCollections.ts';
import {ObjectId} from 'mongodb';
import * as userData from './users.ts';
import * as helpers from './helpers.ts';

export type StarAPIData = {
     _id: ObjectId;
    categories: string,
    gaia_id: string,
    id_2mass: string,
    simbad_name: string,
    simbad_xmatch: string,
    simbad_common: string,
    simbad_spt: string,
    g: number,
    m: number,
    b_r: number,
    xg: number,
    yg: number,
    zg: number,
    d: number
};

/* Get star by ID. Assumes ObjectId. */
export const getStarById = async (theId: ObjectId) : Promise<StarAPIData> => {
    const cleanId = helpers.checkId(theId);

    const starCollection = await stars();
    const theStar = await starCollection?.findOne({_id: cleanId});
    if (!theStar) {
        throw new Error(`Stars: Star with id \"${theId}\"not found.`);
    }
    
    return theStar as StarAPIData;
};

export const getAllStars = async () => {
    const starCollection = await stars();
    const starList = starCollection?.find({}).toArray();
    if (!starList) {
        throw new Error(`Stars: getAllStars() failed.`);
    }
    return starList;
};
