import express from 'express';
import { catalogueItemsRouter } from './routes/catalogueItems';

export const app = express();

app.use(express.json());
app.use('/api/catalogue-items', catalogueItemsRouter);
