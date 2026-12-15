
// parse the csv in chunks
// for each object map their coords, 
// insert chunk into database
// 
import {users, stars} from '../config/mongoCollections.ts';
import fs from "node:fs";
import {parse} from "csv-parse";
import {ObjectId} from 'mongodb';
import { type PushOperator } from 'mongodb';
import * as userData from './users.ts';
import * as helpers from './helpers.ts';



export type StarAPIData = {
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
}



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
                key.column === "x" ||
                key.column === "y" ||
                key.column === "z" ||
                key.column === "g" ||
                key.column === "m"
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
};

/* Get star by ID. Assumes ObjectId. */
export const getStarById = async (theId: ObjectId) : Promise<StarAPIData> => {
    const cleanId = helpers.checkId(theId);

    const starCollection = await stars();
    const theStar = await starCollection?.findOne({_id: cleanId});
    if (!theStar) {
        throw new Error(`Stars: Star with id \"${theId}\"not found.`);
    }
    
    return theStar as StarAPIData;
};
