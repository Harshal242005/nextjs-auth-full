import mongoose from "mongoose";

export async function connect() {

    try {
        mongoose.connect(process.env.MONGO_URI!);
        const connection = mongoose.connection;

        connection.on('connected', () => {
            console.log('Mongo connected successfully');
                  
        })

        connection.on('error', (err) => {
            console.log('MongoDB connection error. Please make sure MongoDB is running');
            
        })
    } catch (error) {
        console.log('Something goes wrong');
        console.log(error);
        
        
    }
    
}