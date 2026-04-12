import mongoose from 'mongoose';

const connectDB = async (connectionUrl) => {
    try{
        if(!connectionUrl){
            throw new Error('Connection URL is required');
        }

        await mongoose.connect(connectionUrl);
        console.log('MongoDB connected successfully');
    } catch (error) {
        console.error('Error connecting to MongoDB:', error);
        throw error;
    }
}

export default connectDB;