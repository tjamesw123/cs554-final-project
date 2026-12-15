import {Router, text} from 'express';
const router = Router();
import { users } from "../config/mongoCollections.ts";
import * as stars from '../data/starData.ts';
import express, { type Express, type Request, type Response } from 'express';

import fs from 'node:fs';

router.route('/').get(async (req, res) => {
  //code here for GET
  try {
    const data = fs.readFileSync(process.env.ELASTIC_API_KEY_FILE ? process.env.ELASTIC_API_KEY_FILE : "", 'utf8');
    console.log(data);
    return res.status(200).json({"message":"hey! "+data.substring(0, data.length-2)});
  } catch (err) {
    console.error(err);
    return res.status(200).json({"message":"No api key!"});
  }
});

router.route('/startest').get(async (req, res) => {
  try {
    await stars.parseCsv();
    return res.status(200).json({"test": "hello!"});
  } catch (e) {
    console.error(e);
    return res.status(400).json({"error": e});
  }
});

export default router;
