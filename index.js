import 'dotenv/config';
import express from 'express';
import cookieParser from 'cookie-parser';
import connectDB from './connection.js';
import authRoutes from './routes/auth.routes.js';
import accountRouter from './routes/account.routes.js';
import transactionRouter from './routes/transaction.routes.js';

const app = express();
const PORT = process.env.PORT;

const startServer = async () => {
    try{
        await connectDB(process.env.MONGO_URI);
        
        app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
    } catch(err){
        console.error('Failed to start server:', err);
        process.exit(1);
    }
}

app.use(express.json());
app.use(cookieParser());
app.use('/api/auth', authRoutes);
app.use('/api/accounts', accountRouter);
app.use('/api/transactions', transactionRouter);

startServer();