import {Router, text} from 'express';
const router = Router();
import * as userData from '../data/users.ts';
import * as stars from '../data/stars.ts';
<<<<<<< HEAD
import * as seed from '../data/seed.ts'
import * as favorites from '../data/favorites.ts';
import * as helpers from '../data/helpers.ts';
=======
import { searchStars } from '../data/elasticSearch.ts';
import * as seed from '../data/seed.ts';
>>>>>>> 7a0c0742aaeb1c9107f2886ad9c28c4415093f3b
import express, { type Express, type Request, type Response } from 'express';
import { ObjectId } from 'mongodb';

import fs from 'node:fs';
import { verifyToken, verifyOptional } from '../middleware.ts';
import { ObjectId } from 'mongodb';

router.route('/').get(async (req, res) => {
  //code here for GET
  try {
    const data = fs.readFileSync(process.env.ELASTIC_API_KEY_FILE ? process.env.ELASTIC_API_KEY_FILE : "", 'utf8');
    console.log(data);
    return res.status(200).json({"message":"hey! "+data.substring(0, data.length-2)});
  } catch (err) {
    let theError = String(err);
    if (err instanceof Error) theError = err.message;
    console.error(theError);
    return res.status(403).json({"error": "No API key!"});
  }
});

router.route('/seed').get(async (req, res) => {
  try {
    await seed.parseCsv();
    return res.status(200).json({"test": "hello! seeded all files!"});
  } catch (err) {
    let theError = String(err);
    if (err instanceof Error) theError = err.message;
    console.error(theError);
    return res.status(500).json({"error": theError});
  }
});

router.route('/all').get(async (req, res) => {
  //code here for GET
  // try {
  //   const data = fs.readFileSync(process.env.ELASTIC_API_KEY_FILE ? process.env.ELASTIC_API_KEY_FILE : "", 'utf8');
  //   console.log(data);
  //   return res.status(200).json({"message":"hey! "+data.substring(0, data.length-2)});
  // } catch (err) {
  //   console.error(err);
  //   return res.status(200).json({"message":"No api key!"});
  // }
  try {
    let starList = await stars.getAllStars();
    // console.log(starList);
    return res.status(200).json({stars: starList});
  } catch (err) {
    let theError = String(err);
    if (err instanceof Error) theError = err.message;
    console.error(theError);
    return res.status(500).json({"error": theError});
  }
});

/* Testing route, gives stars with common names. */
router.route('/common').get(async (req, res) => {
  try {
    let starList = await stars.getAllCommonStars();
    console.log(starList);
    return res.status(200).json({stars: starList});
  } catch (err) {
    let theError = String(err);
    if (err instanceof Error) theError = err.message;
    console.error(theError);
    return res.status(500).json({"error": theError});
  }
});


router.route('/:id').get(verifyOptional, async (req, res) => {
  let userId = res.locals.userId;
  let starId = req.params.id;
  let cleanStarId;
  let cleanUserId;

  /* check ID*/
  try {
    cleanStarId = helpers.checkId(starId);
    if (userId) {
      cleanUserId = helpers.checkId(userId);
    }
  } catch (err) {
    console.log(err);
    let theError = String(err);
    if (err instanceof Error) theError = err.message;
    return res.status(400).json({"error": theError});
  }

  /* Get star */
  try {
    /* Convert straight to ObjectId before anything else. */
    let theStar = await stars.getStarById(cleanStarId);
    if (cleanUserId) {
      await userData.addRecentStar(cleanUserId, cleanStarId);
    }
    return res.status(200).json(theStar);
  } catch (err) {
    console.error(err)
    let theError = String(err);
    if (err instanceof Error) theError = err.message;
    return res.status(404).json({"error": theError});
  }
});

router.route('/:id/favorite').get(async (req, res) => {
  const id = req.params.id;
  let cleanId;
  /* Check id */
  try {
    cleanId = helpers.checkId(id);
  } catch (err) {
    let theError = String(err);
    if (err instanceof Error) theError = err.message;
    console.error(theError);
    return res.status(400).json({"error": theError});
  }

  /* Check star, then get faves. */
  try {
    const favesList = await favorites.getFavsByStarId(cleanId);
    return res.status(200).json({"favorites": favesList})
  } catch (err) {
    let theError = String(err);
    if (err instanceof Error) theError = err.message;
    console.error(theError);
    return res.status(404).json({"error": theError});
  }
});


router.route('/:id/favorite').post(verifyToken, async (req, res) => {
  let starId = req.params.id;
  let userId = res.locals.userId;
  let cleanStarId;
  let cleanUserId;
  try {
    cleanStarId = helpers.checkId(starId);
    cleanUserId = helpers.checkId(userId);
  } catch (err) {
    console.error(err);
    let theError = String(err);
    if (err instanceof Error) theError = err.message;
    return res.status(400).json({"error": theError});
  }

  try {
    let result = await favorites.favoriteStar(cleanUserId, cleanStarId);
    return res.status(200).json(result);
  } catch (err) {
    console.error(err);
    let theError = String(err);
    if (err instanceof Error) theError = err.message;
    console.error(theError);
    return res.status(400).json({"error": theError});
  }
});

export default router;
