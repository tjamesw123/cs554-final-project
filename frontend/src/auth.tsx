import axios from 'axios';
import type { ObjectId } from 'bson';
import type { SignupUser } from './components/modals/SignupModal';
import type { LoginUser } from './components/modals/LoginModal';

const API_URL = "http://localhost:3000/";

type User = {
    _id : string,
    username : string,
    email : string,
    accessToken : string
}


export async function login(user : LoginUser) {
    const response = await axios
        .post(API_URL + "signin", user);
    if (response.data.accessToken) {
        localStorage.setItem("user", JSON.stringify(response.data));
    }
    return response.data;
}

export function logout() {
    localStorage.removeItem("user");
}

export async function register(user : SignupUser) {
    return await axios.post(API_URL + "signup", user);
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
async function getInitialStarData() {
    return await axios.get(API_URL + 'stars');
}

async function getStarData(_id : ObjectId) {
    return await axios.get(API_URL + 'star/'+_id.toHexString(), { headers: authHeader() });
}

async function favoriteStar(_id : ObjectId) {
    return await axios.post(API_URL + 'star/'+_id.toHexString()+'/favorite', { headers: authHeader() });
}

async function unfavoriteStar(_id : ObjectId) {
    return await axios.post(API_URL + 'star/'+_id.toHexString()+'/unfavorite', { headers: authHeader() });
}

async function getFavoriteCountStar(_id : ObjectId) {
    return await axios.get(API_URL + 'star/'+_id.toHexString()+'/favorite'); // { headers: authHeader() }
}

async function getUserFavorites() {
    return await axios.get(API_URL + 'user/favorite', { headers: authHeader() });
}