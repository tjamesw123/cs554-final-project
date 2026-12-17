import { type Request, type Response, type NextFunction } from 'express';
import * as helpers from './data/helpers.ts';
import client from './config/redis.ts';
import jwt from 'jsonwebtoken';

// middleware
export const verifyToken = (req: Request, res: Response, next: NextFunction) => {
    const JWT_SECRET = process.env.JWT_SECRET;
    if (!JWT_SECRET) {
        res.status(500).json({ message: "JWT secret is not defined" });
        return;
    }

    let token = req.headers["x-access-token"] as string;

    if (!token) {
        return res.status(403).send({
        message: "No token provided!"
        });
    }

    jwt.verify(token,
                JWT_SECRET,
                (err, decoded) => {
                if (err) {
                    return res.status(401).send({
                    message: "Unauthorized!",
                    });
                }
                if (!decoded || typeof decoded == "string") {
                    return res.status(401).send({
                    message: "Invalid request!",
                    });
                }
                res.locals.userId = decoded.id;
                next();
                });
};

export const verifyOptional = (req: Request, res: Response, next: NextFunction) => {
    const JWT_SECRET = process.env.JWT_SECRET;
    if (!JWT_SECRET) {
        res.status(500).json({ message: "JWT secret is not defined" });
        return;
    }

    let token = req.headers["x-access-token"] as string;

    if (!token) {
        return next();
    }

    jwt.verify(token,
        JWT_SECRET,
        (err, decoded) => {
        if (err) {
            return next();
        }
        if (!decoded || typeof decoded == "string") {
            return next();
        }
            res.locals.userId = decoded.id;
            next();
        });
};

export const checkForCache = async (req: Request, res: Response, next: NextFunction) => {
    let starId = req.params.id;
    let cleanId;
    try {
        if (typeof starId !== "string") {
            throw new Error('Invalid type for starId.');
        }
        cleanId = helpers.checkId(starId);
    } catch (err) {
        console.error(err);
        let theError = String(err);
        if (err instanceof Error) theError = err.message;
        return res.status(400).json({"error": theError});
    }

    let key = `${cleanId.toString()}`;
    let exists = await client.exists(key);
    if (exists) {
        try { 
            const redisCache = await client.get(key);
            if (!redisCache) {
                throw `Error with Redis cache.`;
            }
            let thisObject = JSON.parse(redisCache);

            const cache = {
                'hit': true,
                'key': key
            }
            thisObject.cache = cache;
            return res.status(200).json({"star": thisObject});
        } catch (err) {
            console.error(err);
            let theError = String(err);
            if (err instanceof Error) theError = err.message;
            return res.status(503).json({"error": theError});
        }
    }
    next();
};