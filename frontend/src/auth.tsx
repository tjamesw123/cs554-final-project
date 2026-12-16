import axios from 'axios';
// import type { ObjectId } from 'bson';
import { ObjectId } from 'bson';
import type { SignupUser } from './components/modals/SignupModal';
import type { LoginUser } from './components/modals/LoginModal';
import type { Dispatch, SetStateAction } from 'react';
import { codeNotFound, starColorsMap, starDistanceScale, type StarData } from './store';

const API_URL = "http://localhost:3000/";




type User = {
    _id : ObjectId,
    username : string,
    email : string,
    recentStars: ObjectId[],
    savedStars: ObjectId[],
    accessToken : string
}

type StarAPIData = {
    _id: ObjectId,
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
        return null; // internal server error
    }
    console.log(request.data)
    const result = request.data["stars"].slice(0, 10000) as StarAPIData[];

    const initialStarData = result.map((currstar) => (
      {
        _id: new ObjectId(),
        starColor: starColorsMap.get(currstar.simbad_spt ? currstar.simbad_spt.replaceAll(" ", "").replaceAll(">", "").replaceAll("=", "").replaceAll("esd", "")[0] : "K") ?? codeNotFound(currstar.simbad_spt), 
        position: [currstar.xg*starDistanceScale,currstar.yg*starDistanceScale,currstar.zg*starDistanceScale],
        scale: 1.
      }));

    console.log(initialStarData);

    return initialStarData as StarData[];
}

// Add to the recent star list
export async function getStarData(_id : ObjectId) {
    return await axios.get(API_URL + 'star/'+_id.toHexString(), { headers: authHeader() });
}

export async function favoriteStar(_id : ObjectId) {
    return await axios.post(API_URL + 'star/'+_id.toHexString()+'/favorite', { headers: authHeader() });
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