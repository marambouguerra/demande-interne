// index.js
import express from 'express';
import cors from 'cors';
import authRoutes from './back-end-auth.js';
import dotenv from 'dotenv';
import dashboardRouter from './dashboard.js'; 
dotenv.config();
const app = express();
import adminRequestsRoutes from './adminRequests.js'; 

app.use(cors({ origin: 'http://localhost:4200' }));
app.use(express.json());

app.use('/api', adminRequestsRoutes);

app.use('/api', authRoutes);

app.use(cors({ origin: 'http://localhost:4200' }));
app.use(express.json());

app.use('/api', dashboardRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Auth API listening on port ${PORT}`);
});



