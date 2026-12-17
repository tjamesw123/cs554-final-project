
import express from 'express';
import cors from 'cors';
import client from './config/redis.ts';
const app = express();
import configRoutes from './routes/index.ts';

app.use('/public', express.static('public'));
app.use(express.json());
app.use(express.urlencoded({extended: true}));

app.use(cors());

configRoutes(app);

await client.connect();

app.listen(3000, () => {
  console.log("We've now got a server!");
  console.log('Your routes will be running on http://localhost:3000');
});
