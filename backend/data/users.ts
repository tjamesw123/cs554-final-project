import {users, stars} from '../config/mongoCollections.ts';
import {ObjectId} from 'mongodb';
import bcrypt from 'bcryptjs';
import * as helpers from './helpers.ts';
import * as starData from './stars.ts';

const SALT_ROUNDS = 12;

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
        savedStars: []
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
        _id: theUser._id.toString(),
        username: theUser.username,
        email: theUser.email,
        recentStars: theUser.recentStars,
        savedStars: theUser.savedStars
    };
};

/* Log in a user. Checks the email and password, returns the user object. */
export const loginUser = async (email: string, password: string) => {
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

    /* Only return the valid fields; i.e., not the password! */
    return {
        _id: theUser._id.toString(),
        username: theUser.username,
        email: theUser.email,
        recentStars: theUser.recentStars,
        savedStars: theUser.savedStars
    };
};