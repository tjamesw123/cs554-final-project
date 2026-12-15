import { ObjectId } from 'mongodb';
import {users, stars, favorites} from '../config/mongoCollections.ts';
import * as helpers from './helpersData.ts';
import * as userData from './userData.ts';
import * as starData from './starData.ts'

export type FavoriteData = {
    _id: ObjectId,
    starId: ObjectId,
    userId: ObjectId
};

export const getFavsByStarId = async (starId: ObjectId) => {
    const cleanId = helpers.checkId(starId);

    const starCollection = await stars();
    if (!starCollection) {
        throw new Error(`Favorites: Star collection unavailable.`);
    }

    const theStar = await starCollection.findOne({_id: cleanId});
    if (!theStar) {
        throw new Error(`Favorites: Star with id \"${cleanId}\"not found.`);
    }

    const favesCollection = await favorites();
    if (!favesCollection) {
        throw new Error(`Favorites: Favorite collection unavailable.`);
    }

    const favesList = await favesCollection.find({starId: cleanId}).toArray();
    if (!favesList) {
        return [];
    }
    /* if empty, returns empty list by default. */
    return favesList;
};

export const getFavsByUserId = async (userId: ObjectId) => {
    const cleanId = helpers.checkId(userId);

    const userCollection = await users();
    if (!userCollection) {
        throw new Error(`Favorites: User collection unavailable.`);
    }

    const theUser = await userCollection.findOne({_id: cleanId});
    if (!theUser) {
        throw new Error(`Favorites: User with id \"${cleanId}\"not found.`);
    }

    const favesCollection = await favorites();
    if (!favesCollection) {
        throw new Error(`Favorites: Favorite collection unavailable.`);
    }

    const favesList = await favesCollection.find({userId: cleanId}).toArray();
    if (!favesList) {
        return [];
    }
    /* if empty, returns empty list by default. */
    return favesList;
};

export const favoriteStar = async (userId: ObjectId, starId: ObjectId) => {
    // check if user and star exist
    // check if favorite is already there
    // add it. if not, remove it.
    const cleanUserId = helpers.checkId(userId);
    const cleanStarId = helpers.checkId(starId);

    /* 
     * These could just be replaced with the defined methods in starData
     * and userData, but I fear the error checking will be nasty.
     */
    const userCollection = await users();
    if (!userCollection) {
        throw new Error(`Favorites: User collection unavailable.`);
    }
    const theUser = await userCollection.findOne({_id: cleanUserId});
    if (!theUser) {
        throw new Error(`Favorites: User with id \"${cleanUserId}\"not found.`);
    }

    const starCollection = await stars();
    if (!starCollection) {
        throw new Error(`Favorites: Star collection unavailable.`);
    }
    const theStar = await starCollection.findOne({_id: cleanStarId});
    if (!theStar) {
        throw new Error(`Favorites: Star with id \"${cleanStarId}\"not found.`);
    }

    const favesCollection = await favorites();
    if (!favesCollection) {
        throw new Error(`Favorites: Favorite collection unavailable.`);
    }

    let existingFave = await favesCollection.findOne({
        starId: cleanStarId,
        userId: cleanUserId
    });

    /* if favorite exists already, delete. */
    if (existingFave) {
        let deletedConfirmation = await favesCollection.findOneAndDelete({
            starId: cleanStarId,
            userId: cleanUserId
        });
        if (!deletedConfirmation) {
            throw new Error(`Favorites: Could not remove favorite.`);
        }
        return {deleted: true};
    }

    /* if not, add favorite. */
    const newFavorite = {
        userId: cleanUserId,
        starId: cleanStarId
    };
    let insertInfo = await favesCollection.insertOne(newFavorite);
    if (!insertInfo.acknowledged || !insertInfo.insertedId) {
        throw new Error(`Favorites: Could not add favorite.`);
    }
    return newFavorite as FavoriteData;
};