import {Router, text} from 'express';
import axios from 'axios';
const router = Router();
import * as userData from '../data/users.ts';
import * as stars from '../data/stars.ts';
import { searchStars } from '../data/elasticSearch.ts';
import * as seed from '../data/seed.ts';
import * as favorites from '../data/favorites.ts';
import * as helpers from '../data/helpers.ts';
import express, { type Express, type Request, type Response } from 'express';

import fs from 'node:fs';
import { verifyToken, verifyOptional, checkForCache } from '../middleware.ts';
import { ObjectId } from 'mongodb';
import client from '../config/redis.ts';
const API_URL = "https://asteriastar.com/api/v0/search"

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

router.route('/search').get(async (req, res) => {
  const query = req.query.q;
  if (typeof query !== 'string' || !query.trim() || query.trim().length > 200) {
    return res.status(400).json({ error: 'A search query of 1 to 200 characters is required.' });
  }

  try {
    const results = await searchStars(query.trim());
    return res.status(200).json({
      query: query.trim(),
      count: results.length,
      results
    });
  } catch (error) {
    console.error('Star search failed:', error);
    return res.status(503).json({ error: 'Unable to search stars.' });
  }
});

router.route('/:id').get([verifyOptional, checkForCache], async (req: Request, res: Response) => {
  let userId = res.locals.userId;
  let starId = req.params.id;
  let cleanStarId;
  let cleanUserId;
  let key;

  /* check ID*/
  try {
    if (typeof starId !== "string") {
      throw new Error('Invalid type for starId.');
    }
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


  let theStar;
  /* Get star */
  try {
    /* Convert straight to ObjectId before anything else. */
    theStar = await stars.getStarById(cleanStarId);
    if (cleanUserId) {
      await userData.addRecentStar(cleanUserId, cleanStarId);
    }
  } catch (err) {
    console.error(err)
    let theError = String(err);
    if (err instanceof Error) theError = err.message;
    return res.status(404).json({"error": theError});
  }
  try {
    const request = await axios.get(API_URL + `?type=star&q=${theStar.simbad_common || theStar.simbad_name}&limit=1`);
    if (request.data.data.count === 0 || request.data["error"]) {
      theStar.description = null;
    } else {
      console.log(request.data.data.results)
      let theSummary = request.data.data.results[0].summary;
      theSummary = helpers.checkString(theSummary);
      theStar.description = theSummary;
    }
  } catch (err) {
    /* Don't throw on failure, leave description unavailable */
    console.error(err);
    theStar.description = null;
  }

  /* Cache for Redis */
  try {
    key = `${cleanStarId.toString()}`;
    await client.set(key, JSON.stringify(theStar));
    const cache = {
      "hit": false,
      "key": key
    };
    theStar.cache = cache;
  } catch (err) {
    let theError = String(err);
    if (err instanceof Error) theError = err.message;
    console.error(theError);
    return res.status(502).json({"error": theError});
  }
  return res.status(200).json({ "star": theStar });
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
