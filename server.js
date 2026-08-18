const express = require('express');
const app = express();
require('dotenv').config();

const PORT =  3000;
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
const db = require('./db');

const userRouter = require('./routes/userRoutes');
const candidateRouter = require('./routes/candidateRoutes');


app.use('/users', userRouter);
app.use('/candidates',  candidateRouter);


app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});