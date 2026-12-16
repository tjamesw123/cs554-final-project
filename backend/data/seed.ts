/*
 * Seed file for the star data!
 * Seeds the database with over 100K stars. Fun times.
 */

import {parse} from "csv-parse";
import {ObjectId} from 'mongodb';
import * as helpers from './helpers.ts';

import { stars } from '../config/mongoCollections.ts';
import fs from "node:fs";

export const parseCsv = async () => {
    /* Let the parser know how our data is set up */
    interface starCSV {
        _id: ObjectId;
        categories: string,
        gaia_id: string,
        id_2mass: string,
        simbad_name: string,
        simbad_xmatch: string,
        simbad_common: string,
        simbad_spt: string,
        g: number,
        m: number,
        b_r: number,
        xg: number,
        yg: number,
        zg: number,
        d: number
    };

    /**
     * Parse strings and numerical values; if numerical, convert them for now.
     * Console log if something isn't right so we can clean up the data later.
     * Default path starts at backend, so we have to tell it to search from data.
     */
    const theParser = fs.createReadStream("data/gcns4_data_sorted_final.csv").pipe(
    parse({
        columns: true,
        skip_empty_lines: true,
        trim: true,
        bom: true,
        cast: (value, key) => {
            if (value.trim().length === 0) {
                /* Normalize, turn empty fields into null values. */
                return null;
            }
            /* Cast numbers to number values. */
            if (
                key.column === "xg" ||
                key.column === "yg" ||
                key.column === "zg" ||
                key.column === "g" ||
                key.column === "m" ||
                key.column === "b_r" ||
                key.column === "d" 
            ) {
                if (Number.isNaN(Number(value))) {
                    //throw (`Error: \'${key.column}: ${value}\' is not a valid number.`);
                    return null;
                }
                return Number(value);
            }

            /* Some simbad_name entries have "NAME ", clean them */
            if (key.column === "simbad_name" && value.startsWith("NAME ")) {
                return value.slice(5);
                
            }
            if (key.column === "simbad_spt") {
                if (!([..."OBAFGKMLTYDC"].some(c => value.toUpperCase().includes(c)))) {
                    console.error(`SPT: \'${value}\'`);
                    return null;
                }
            }
            return value;
        }
    }));

    let starList = [];
    for await (const record of theParser) {
        const data = record as starCSV;
        data._id = new ObjectId();
        // console.log(data);
        starList.push(data);
    }

    /* Avoid extra overhead on the insert, also to make sure it's actually working */
    const BUFSIZE = 1000;
    const starCollection = await stars();
    if (starCollection === undefined) {
        throw `Seed: error: starCollection failed to initialize.`;
    }

    /* TODO: DROP STAR TABLE IF INITIALIZED ALREADY */
    for (let i = 0; i < starList.length; i += BUFSIZE) {
        const batch = starList.slice(i, i + BUFSIZE);
        await starCollection.insertMany(batch);
    }
    console.log(`Inserted ${starList.length} stars.`);
};