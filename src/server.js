import express from "express";
import dotenv from "dotenv";
import helmet from "helmet";
import cors from "cors";


// .env file load karne ke liye
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

import shorturlsRouter from './routes/shorturls.js';
app.use('/shorturls', shorturlsRouter);

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Test route
app.get("/", (req, res) => {
  res.json({ message: "URL Shortener Microservice is running 🚀" });
});

import errorHandler from './middleware/errorHandler.js';

app.use(errorHandler);


app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
