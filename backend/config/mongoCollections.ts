import type { Collection, Document } from 'mongodb';
import {dbConnection} from './mongoConnection.ts';

/* This will allow you to have one reference to each collection per app */
/* Feel free to copy and paste this this */
const getCollectionFn = (collection: string) => {
  let _col: Collection<Document> | undefined = undefined;

  return async () => {
    if (!_col) {
      const db = await dbConnection();
      _col = await db?.collection(collection);
    }

    return _col;
  };
};

export const users = getCollectionFn('users');
export const stars = getCollectionFn('stars');
export const favorites = getCollectionFn('favorites');
