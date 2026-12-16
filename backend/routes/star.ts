import {Router, text} from 'express';
const router = Router();
import { users } from "../config/mongoCollections.ts";
import * as stars from '../data/stars.ts';
import { searchStars } from '../data/elasticSearch.ts';
import * as seed from '../data/seed.ts';
import express, { type Express, type Request, type Response } from 'express';
import { ObjectId } from 'mongodb';

import fs from 'node:fs';
import { verifyToken } from '../middleware.ts';

router.route('/').get(async (req, res) => {
  //code here for GET
  try {
    const data = fs.readFileSync(process.env.ELASTIC_API_KEY_FILE ? process.env.ELASTIC_API_KEY_FILE : "", 'utf8');
    console.log(data);
    return res.status(200).json({"message":"hey! "+data.substring(0, data.length-2)});
  } catch (err) {
    if (err instanceof Error) {
      console.error(err);
      return res.status(200).json({"message":"No api key!"});
    }
  }
});

router.route('/seed').get(async (req, res) => {
  try {
    await seed.parseCsv();
    return res.status(200).json({"test": "hello!"});
  } catch (err) {
    if (err instanceof Error) {
      console.error(err);
      return res.status(400).json({"error": err});
    }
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
    const starList = await stars.getAllStars();
    return res.status(200).json({ stars: starList });

  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Unable to retrieve stars.' });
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

router.route('/:id').get(async (req, res) => {
  //get one star by id
  const id = req.params.id;

  if (!ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid star ID.' });
  }

  try {
    const star = await stars.getStarById(new ObjectId(id));
    return res.status(200).json({ star });
  } catch (e) {
    console.error(e);

    if (e instanceof Error && e.message.includes('not found')) {
      return res.status(404).json({ error: 'Star not found.' });
    }

    return res.status(500).json({ error: 'Unable to retrieve star.' });
  }
});

router.route('/:id/favorite').get(async (req, res) => {

  const id = req.params.id;

  return res.status(200).json({"message":"get favorites on star"});
});


router.route('/:id/favorite').post(verifyToken, async (req, res) => {

  const id = req.params.id;

  

  //code here for POST
  return res.status(200).json({"message":"favorite star"});
});

router.route('/:id/unfavorite').post(verifyToken, async (req, res) => {

  const id = req.params.id;

  return res.status(200).json({"message":"unfavorite star"});
});

export default router;
