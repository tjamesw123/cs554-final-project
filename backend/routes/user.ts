import {Router, text} from 'express';
const router = Router();
import * as stars from '../data/stars.ts';

import fs from 'node:fs';
import { verifyToken } from '../middleware.ts';
import { createUser, loginUser, getUserById } from '../data/users.ts';
import * as favorites from '../data/favorites.ts';



export type LoginUser = {
  "email": string,
  "password": string
}

export type SignupUser = {
  "username": string,
  "email": string,
  "password": string
}
import * as helpers from '../data/helpers.ts';

router.route('/signin').post(async (req, res) => {
  const loginInfo = req.body as LoginUser;
  try {
    loginInfo.email = helpers.checkEmail(loginInfo.email);
    loginInfo.password = helpers.checkPassword(loginInfo.password);
  } catch (err) {
    console.error(err);
     return res.status(400).json({"error" : "Invalid signin request"});
  }
 
  let returnedUser;
  try {
     returnedUser = await loginUser(loginInfo.email, loginInfo.password);
  } catch (err) {
    if (err instanceof Error) {
      return res.status(400).json({"error" : err.message});
    }
    return res.status(400).json({"error" : "Signin request failed"});
  }
  
  console.log("Signed in user!");
  return res.status(200).json(returnedUser);
});

router.route('/signup').post(async (req, res) => {
  console.log("user signing up");
  console.log(req.body);
  const signupInfo = req.body as SignupUser;
  try {
    signupInfo.username = helpers.checkUsername(signupInfo.username);
    signupInfo.email = helpers.checkEmail(signupInfo.email);
    signupInfo.password = helpers.checkPassword(signupInfo.password);
  } catch (err) {
    if (err instanceof Error) {
      console.log({"error" : "Invalid signup request: " + err.message});
      return res.status(400).json({"error" : "Invalid signup request: " + err.message});
    }
    if (typeof err == 'string') {
      console.log({"error" : "Invalid signup request: " + err});
      return res.status(400).json({"error" : "Invalid signup request: " + err});
    }
    console.log({"error" : "Signup request failed"});
    return res.status(400).json({"error" : "Signup request failed"});
  }
  
  let returnedUser;
  try {
     returnedUser = await createUser(signupInfo.username, signupInfo.email, signupInfo.password);
  } catch (err) {
    if (err instanceof Error) {
      console.log({"error" : err.message});
      return res.status(400).json({"error" : err.message});
    }
    console.log({"error" : "Signup request failed"});
    return res.status(400).json({"error" : "Signup request failed"});
  }
  
  console.log("Signed up user!");
  return res.status(200).json(returnedUser);
});

router.route('/favorite').get(verifyToken, async (req, res) => {
  const theId = res.locals.userId;
  let cleanId;
  /* Check id */
  try {
    cleanId = helpers.checkId(theId);
  } catch (err) {
    let theError = String(err);
    if (err instanceof Error) theError = err.message;
    console.error(theError);
    return res.status(400).json({"error": theError});
  }

  /* Check user, then get faves. */
  try {
    const starList = await favorites.getFavsByUserId(cleanId);
    return res.status(200).json({"favorites": starList})
  } catch (err) {
    let theError = String(err);
    if (err instanceof Error) theError = err.message;
    console.error(theError);
    return res.status(404).json({"error": theError});
  }
});

router.route('/history').get(verifyToken, async (req, res) => {
  const theId = res.locals.userId;
  let cleanId;
  /* Check id */
  try {
    cleanId = helpers.checkId(theId);
  } catch (err) {
    let theError = String(err);
    if (err instanceof Error) theError = err.message;
    console.error(theError);
    return res.status(400).json({"error": theError});
  }
  /* Check user, then get recents. */
  try {
    const theUser = await getUserById(cleanId);
    return res.status(200).json({"history": theUser.recentStars})
  } catch (err) {
    let theError = String(err);
    if (err instanceof Error) theError = err.message;
    console.error(theError);
    return res.status(404).json({"error": theError});
  }
  return res.status(200).json({"message":"history for logged in user"});
});

export default router;
