import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { errorHandler } from './middlewares/error.middleware';

// Import all module routes
import { restaurantRoutes } from './modules/restaurant';
// import { customerRoutes } from './modules/customer';
// import { deliveryRoutes } from './modules/delivery';
// import { adminRoutes } from './modules/admin';

const app: Application = express();

// Security Middlewares
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));
app.use(cors());

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
});
app.use('/api', limiter);

// Body Parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static Files - Serve uploaded images
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Health Check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'BringBite API is running' });
});

// API Routes - All Modules
app.use('/api/restaurant', restaurantRoutes);

// Error Handler (must be last)
app.use(errorHandler);

export default app;
