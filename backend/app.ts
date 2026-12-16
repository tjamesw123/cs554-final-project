
import express from 'express';
import cors from 'cors';
import client from './config/redis.ts';
const app = express();
import configRoutes from './routes/index.ts';
// import session from 'express-session';

app.use('/public', express.static('public'));
app.use(express.json());
app.use(express.urlencoded({extended: true}));


// var corsOptions = {
//   origin: "http://localhost:8081"
// };

app.use(cors());

// app.use(session({
//   name: 'ClubAuthState',
//   secret: 'some secret string!',
//   resave: false,
//   saveUninitialized: false,
//   cookie: {maxAge: 60000}
// }));

configRoutes(app);

await client.connect();

app.listen(3000, () => {
  console.log("We've now got a server!");
  console.log('Your routes will be running on http://localhost:3000');
});
