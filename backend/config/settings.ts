


export const mongoConfig = {
  serverUrl: 'mongodb://' + (process.env.MONGODB_USERNAME == undefined ? "user" : process.env.MONGODB_USERNAME) + ':' + (process.env.MONGODB_PASSWORD == undefined ? 'pass' : process.env.MONGODB_PASSWORD) + '@mongodb:27017/',
  database: 'cs554-final-project'
};
