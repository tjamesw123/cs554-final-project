import {Db, MongoClient} from 'mongodb';
import {mongoConfig} from './settings.ts';

let _connection: MongoClient | undefined = undefined;
let _db: Db | undefined = undefined;

const dbConnection = async () => {
  if (!_connection) {
    _connection = await MongoClient.connect(mongoConfig.serverUrl);

    _db = _connection.db(mongoConfig.database);
  }

  return _db;
};
const closeConnection = async () => {
  await _connection?.close();
};

export {dbConnection, closeConnection};
