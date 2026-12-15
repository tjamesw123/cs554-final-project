import express, { type Express, type Request, type Response } from 'express';
import authRoutes from './auth_routes.ts';
import starRoutes from './star.ts';
import userRoutes from './user.ts';

const constructorMethod = (app: Express) => {
  app.use('/', authRoutes); // test routes
  app.use('/star/', starRoutes); // star and initial star seed
  app.use('/user/', userRoutes); // user

  app.use('{*splat}', (req: Request, res: Response) => {
    return res.status(404).json({
      message: 'Error 404 resource not found'
    });
  });
};

export default constructorMethod;
