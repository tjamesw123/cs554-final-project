import {users, stars} from '../config/mongoCollections.ts';
import {ObjectId} from 'mongodb';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import * as helpers from './helpers.ts';
import * as starData from './stars.ts';
import { type Request, type Response, type NextFunction } from 'express';
import { type StarAPIData } from './stars.ts';

const SALT_ROUNDS = 12;


type UserResponse = {
    _id : ObjectId,
    username : string,
    email : string,
    recentStars: ObjectId[],
    accessToken : string
}


/* Creates a new user and adds it to the users collection. */
export const createUser = async (
    username: string,
    email: string,
    password: string
) => {
    /* initial input validation */
    const cleanUsername = helpers.checkUsername(username);
    const cleanEmail = helpers.checkEmail(email);
    const cleanPassword = helpers.checkPassword(password);

    const userCollection = await users();

    /* TypeScript checking. This could mean something is amiss with MongoDB. */
    if (userCollection === undefined) {
        throw new Error(`Users: userCollection not established.`);
    }

    const emailExists = await userCollection.findOne({email: cleanEmail});
    if (emailExists) {
        throw new Error(`Users: An account with this email already exists.`);
    }

    const userExists = await userCollection.findOne({username: { $regex: `^${cleanUsername}$`, $options: "i"}});
    if (userExists) {
        throw new Error(`Users: An account with this username already exists.`);
    }

    const hashedPassword = await bcrypt.hash(cleanPassword, SALT_ROUNDS);

    const newUser = {
        username: cleanUsername,
        email:     cleanEmail,
        password:  hashedPassword,
        recentStars: [],
    };

    const insertData = await userCollection.insertOne(newUser);
    if (!insertData.acknowledged || insertData.insertedId === undefined) {
        throw new Error("Users: Failed to create new user.");
    }

    return await getUserById(insertData.insertedId);
};

/* Get user by ID. Assumes ObjectId. */
export const getUserById = async (theId: ObjectId) => {
    const cleanId = helpers.checkId(theId);

    const userCollection = await users();
    const theUser = await userCollection?.findOne({_id: cleanId});
    if (!theUser) {
        throw new Error(`Users: User with id \"${theId}\"not found.`);
    }

    /* Only return the valid fields; i.e., not the password! */
    return {
        _id: theUser._id,
        username: theUser.username,
        email: theUser.email,
        recentStars: theUser.recentStars,
    };
};

/* Log in a user. Checks the email and password, returns the user object. */
export const loginUser = async (email: string, password: string) : Promise<UserResponse> => {
    try {
        email = helpers.checkEmail(email);
    } catch (e) {
        console.log(e);
        throw new Error(`Users: A valid email is required.`);
    }
    email = helpers.checkString(email);
    password = helpers.checkPassword(password);

    const userCollection = await users();
    /* TypeScript checking. This could mean something is amiss with MongoDB. */
    if (userCollection === undefined) {
        throw new Error(`Users: userCollection not established.`);
    }

    const theUser = await userCollection.findOne({email: email});

    if (!theUser) {
        throw new Error(`Users: invalid email or password.`);
    }

    const passwordMatch = await bcrypt.compare(
        password.trim(),
        theUser.password
    );
    if (!passwordMatch) {
        throw new Error(`Users: invalid email or password.`);
    }

    const JWT_SECRET = process.env.JWT_SECRET;
    console.log(JWT_SECRET);
    if (!JWT_SECRET) {
        throw new Error("JWT secret is not defined");
    }
    const token = jwt.sign({ id: theUser._id },
                              JWT_SECRET,
                              {
                                algorithm: 'HS256',
                                // allowInsecureKeySizes: true,
                                expiresIn: 86400, // 24 hours, 3600 sec = 1 hour
                              });
                              
    // .toHexString()
    /* Only return the valid fields; i.e., not the password! */
    return {
        _id: theUser._id,
        username: theUser.username,
        email: theUser.email,
        recentStars: theUser.recentStars,
        accessToken: token
    };
};

export const addRecentStar = async (userId: ObjectId, starId: ObjectId) => {
    const RECENT_COUNT = 25;
    const cleanUserId = helpers.checkId(userId);
    const cleanStarId = helpers.checkId(starId);
    const userCollection = await users();

    if (!userCollection) {
        throw new Error(`Users: User collection unavailable.`);
    }

    const theUser = await getUserById(cleanUserId);

    const starCollection = await stars();
    if (!starCollection) {
        throw new Error(`Users: Star collection unavailable.`);
    }
    const theStar = await starCollection.findOne({_id: cleanStarId});
    if (!theStar) {
        throw new Error(`Users: Star with id \"${cleanStarId}\"not found.`);
    }

    let tempList = theUser.recentStars;
    console.log(tempList);
    if (tempList.length !== 0 && tempList[tempList.length - 1].equals(cleanStarId)) {
        return theUser;
    }

    if (theUser.recentStars.length === RECENT_COUNT) {
        tempList = tempList.slice(1);
    }

    tempList.push(cleanStarId);
    const updatedUser = await userCollection.findOneAndUpdate(
        { _id: cleanUserId},
        { $set: { recentStars: tempList }},
        { returnDocument: 'after' }
    );

    if (!updatedUser) {
        throw new Error(`Users: User recent stars update failed.`)
    }
    return await getUserById(cleanUserId);
};

export const getRecentStarsById = async (userId: ObjectId) => {
    let cleanUserId = helpers.checkId(userId);
    let theUser = await getUserById(cleanUserId);
    return theUser.recentStars;
};