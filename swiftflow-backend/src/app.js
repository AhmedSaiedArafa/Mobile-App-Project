import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import authRoutes from './routes/auth.js';
import meRoutes from './routes/me.js';
import accountsRoutes from './routes/accounts.js';
import ipasRoutes from './routes/ipas.js';
import recipientsRoutes from './routes/recipients.js';
import transfersRoutes from './routes/transfers.js';
import billsRoutes from './routes/bills.js';
import transactionsRoutes from './routes/transactions.js';
import notificationsRoutes from './routes/notifications.js';
import devicesRoutes from './routes/devices.js';
import catalogRoutes from './routes/catalog.js';

import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.use('/auth', authRoutes);
app.use('/me', meRoutes);
app.use('/accounts', accountsRoutes);
app.use('/ipas', ipasRoutes);
app.use('/recipients', recipientsRoutes);
app.use('/transfers', transfersRoutes);
app.use('/bills', billsRoutes);
app.use('/transactions', transactionsRoutes);
app.use('/notifications', notificationsRoutes);
app.use('/devices', devicesRoutes);
app.use('/catalog', catalogRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
