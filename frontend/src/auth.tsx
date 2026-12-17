import axios from 'axios';
// import type { ObjectId } from 'bson';
import { ObjectId } from 'bson';
import type { SignupUser } from './components/modals/SignupModal';
import type { LoginUser } from './components/modals/LoginModal';
import type { Dispatch, SetStateAction } from 'react';
import { codeNotFound, starColorsMap, starDistanceScale, type StarData } from './store';
import type { FavoriteData, nameAndId } from './components/Favorites';

const API_URL = "http://localhost:3000/";

// star data that's returned by mongoDB and elastic search
export type StarFields = {
    categories?: string | null;
    gaia_id?: string | null;
    id_2mass?: string | null;
    simbad_name?: string | null;
    simbad_xmatch?: string | null;
    simbad_common?: string | null;
    simbad_spt?: string | null;
    g?: number | string | null;
    m?: number | string | null;
    b_r?: number | string | null;
    xg?: number | string | null;
    yg?: number | string | null;
    zg?: number | string | null;
    d?: number | string | null;
};

type User = {
    _id : ObjectId,
    username : string,
    email : string,
    recentStars: ObjectId[],
    savedStars: ObjectId[],
    accessToken : string
}

export type StarAPIData = StarFields & {
    _id: string;
    description: string;
    cache: { hit: boolean; key: string; };
};

export type StarSearchResult = StarFields & {
    mongoId: string;
    elasticId: string;
};

type StarSearchResponse = {
    query: string;
    count: number;
    results: StarSearchResult[];
};

export function getStarName(star: StarFields) {
    return star.simbad_common ||
        star.simbad_name ||
        star.gaia_id ||
        star.id_2mass ||
        'Unnamed Star';
}


// {
//         _id: theUser._id.toHexString(),
//         username: theUser.username,
//         email: theUser.email,
//         recentStars: theUser.recentStars,
//         savedStars: theUser.savedStars,
//         accessToken: token
//     }



export async function login(user : LoginUser) {
    const response = await axios.post(API_URL + "user/signin", user);
    console.log(response);
    if (response.data.accessToken) {
        localStorage.setItem("user", JSON.stringify(response.data));
    }
    return response.data;
}

export function logout(setLoggedIn : Dispatch<SetStateAction<boolean>>) {
    localStorage.removeItem("user");
    setLoggedIn(false);
}

export async function register(user : SignupUser) {
    const response = await axios.post(API_URL + "user/signup", user);
    console.log(response);
    return response.data;
}

export function getCurrentUser() : User | null {
    const user = localStorage.getItem('user');
    if (!user) {
        return null;
    }
    return JSON.parse(user);
}


// Initializer
export async function getCurrentFavorites() : Promise<nameAndId[]> {
    
    const favorites = (await getUserFavorites()).data.favorites;

    const resolvedFavorites = await Promise.all(
        favorites.map(async (s: FavoriteData) => {
        console.log(s.starId);
        if (s.starId instanceof ObjectId) {
            const star = (await getStarData(s.starId)).data.star;

            return {
                name: getStarName(star),
                _id: s.starId
            };
        } else {
            const star = (await getStarData(new ObjectId(s.starId))).data.star;

            return {
                name: getStarName(star),
                _id: new ObjectId(s.starId)
            };
        }
        
        })
    );
    console.log("Done getting current favorites");
    return resolvedFavorites;
}

export async function getCurrentHistory() : Promise<nameAndId[]> {
    
    const history = (await getUserHistory()).data.history;

    const resolvedHistory = await Promise.all(
        history.map(async (s: ObjectId) => {
        console.log(s);
        if (s instanceof ObjectId) {
            const star = (await getStarData(s)).data.star;

            return {
                name: getStarName(star),
                _id: s
            };
        } else {
            const star = (await getStarData(new ObjectId(s))).data.star;

            return {
                name: getStarName(star),
                _id: new ObjectId(s)
            };
        }
        
        })
    );
    console.log("Done getting current history");
    return resolvedHistory;
}


export function authHeader() {
    // const userStr = localStorage.getItem('user');
    // if (!userStr) {
    //     return {};
    // }
    // const user = JSON.parse(userStr);

    const user = getCurrentUser();

    if (user && user.accessToken) {
        // return { Authorization: 'Bearer ' + user.accessToken };
        return { 'x-access-token': user.accessToken };
    } else {
        return {};
    }
}

// Fetch data requests
// Used for filling out the frontends starmap
export async function getInitialStarData() {
    const request = await axios.get(API_URL + 'star/all');
    if (request.data["error"]) {
        return null;
    }

    const result = request.data["stars"].slice(0, 10000) as StarAPIData[];

    const initialStarData = result.map((currstar) => (
      {
        _id: new ObjectId(currstar._id),
        starColor: starColorsMap.get(currstar.simbad_spt ? currstar.simbad_spt.replaceAll(" ", "").replaceAll(">", "").replaceAll("=", "").replaceAll("esd", "")[0] : "K") ?? codeNotFound(currstar.simbad_spt ?? ""),
        position: [
            Number(currstar.xg) * starDistanceScale,
            Number(currstar.yg) * starDistanceScale,
            Number(currstar.zg) * starDistanceScale
        ],
        scale: 1.
      }));

    return initialStarData as StarData[];
}
// Add to the recent star list
export async function getStarData(_id : ObjectId) {
    return await axios.get(API_URL + 'star/'+_id.toHexString(), { headers: authHeader() });
}

// search for the stars with elasticsearch
export async function searchStars(query: string) {
    const response = await axios.get<StarSearchResponse>(
        API_URL + 'star/search',
        {
            params: { q: query }
        }
    );

    return response.data.results;
}

export async function favoriteStar(_id : ObjectId) {
    return await axios.post(API_URL + 'star/'+_id.toHexString()+'/favorite', {}, { headers: authHeader() });
}

export async function unfavoriteStar(_id : ObjectId) {
    return await axios.post(API_URL + 'star/'+_id.toHexString()+'/unfavorite', { headers: authHeader() });
}

export async function getFavoriteCountStar(_id : ObjectId) {
    return await axios.get(API_URL + 'star/'+_id.toHexString()+'/favorite'); // { headers: authHeader() }
}

export async function getUserFavorites() {
    return await axios.get(API_URL + 'user/favorite', { headers: authHeader() });
}

export async function getUserHistory() {
    return await axios.get(API_URL + 'user/history', { headers: authHeader() });
}