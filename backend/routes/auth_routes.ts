import {Router, text} from 'express';
const router = Router();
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

export default router;
