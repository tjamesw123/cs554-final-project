export const validateString = (value : string | undefined, valueName : string) : string => {
    if (typeof value == 'undefined') {
        throw Error(valueName+" is undefined!");
    }
    if (typeof value != 'string') {
        throw Error(valueName+" is not string!");
    }
    value = value.trim();
    if (value.length === 0) {
        throw Error(valueName+' cannot be an empty string or just spaces!');
    }
    return value;
}

import {ObjectId} from 'bson';
/**
 * helpers.ts
 * 
 * Helper functions for the data layer / data functions.
 * Email addresses, backend usage! Types are inferred.
 */

/* Check and throw if string is not valid. */
export const checkString = (theString: string) => {
    if (!theString || theString.trim().length === 0) {
        throw `Validation: \"${theString}\" is not a valid string.`;
    }
    return theString.trim();
};

/**
 * Check and throw if username isn't alphanumeric, 3-24 chars.
 */
export const checkUsername = (username: string) => {
    username = checkString(username);
    const alphaNumeric = /^[A-za-z0-9]*$/;
    if (!alphaNumeric.test(username)) throw `${username} must be alphanumeric (letters and numbers only).`
    checkStringLength(username, 3, 24, false);
    return username;
};

/* Check and throw if ObjectId is not valid. Data-layer ObjectIds should
 * be treated as ObjectId objects instead of strings to avoid confusion.
 * If they're something client-facing, like a URL, use strings then.
 */
export const checkId = (theId: ObjectId) => {
    if (!ObjectId.isValid(theId)) {
        throw `Validation: \"${theId}\" is not a valid ObjectId.`
    }
    return theId;
};

/**
 * Checks a password.
 * Length must be from 8 to 32. This is arbitrary, can be changed if need be.
 * At least one letter, one number, and one special character required.
 */
export const checkPassword = (password: string) => {
    password = checkString(password);
    checkStringLength(password, 8, 32, true);
    const numRegex = /\d/;
    const uppercaseRegex = /[A-Z]/;
    const lowercaseRegex = /[a-z]/;
    const specialRegex = /\W/;

    let numBool = false;
    let uppercaseBool = false;
    let lowercaseBool = false;
    let specialBool = false;

    for (let char of password) {
        if (numRegex.test(char)) numBool = true;
        else if (uppercaseRegex.test(char)) uppercaseBool = true;
        else if (lowercaseRegex.test(char)) lowercaseBool = true;
        else if (specialRegex.test(char)) specialBool = true;
    }

    if (!numBool || !uppercaseBool || !lowercaseBool || !specialBool) {
        throw `Validation: Password must contain at least one lowercase letter, one uppercase letter, one number, and one special character.`;
    }
    return password;
};

/**
 * Checks a name (either first or last).
 * Allow Latin letters (including diacritics), spaces, hyphens, and apostrophes.
 */
export const checkName = (name: string) => {
    name = checkString(name);
    const nameRegex = /^[\p{Script=Latin} '\-]+$/u;
    if (!nameRegex.test(name)) {
        throw `Validation: \"${name}\" must only contain letters, spaces, hyphens, or apostrophes.`;
    }
    return name;
};

export const checkEmail = (email: string) => {
    email = checkString(email);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw `Validation: \"${email}\" is not a valid email address.`;
    }
    return email;
};

/**
 * Use this internally only! min and max are not checked.
 * If "max" not provided, string is only checked for being at least "min" long.
 * NO returns.
 */
export const checkStringLength = (
    theString: string,
    min: number,
    max: number,
    isPass: boolean
) => {
    if (!max) {
        if (theString.length < min) {
            throw `Validation: ${isPass? "Password" :  + `\"${theString}\"`} is not a valid length (at least ${min}).`;
        }
    }

    if (theString.length < min || theString.length > max) {
        throw `Validation: ${isPass? "Password" :  + `\"${theString}\"`} is not a valid length (must be between ${min} and ${max}).`;
    }
};