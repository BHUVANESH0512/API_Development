const express = require("express");
const app = express();
app.use(express.json())

//Import customer routes

const customerRoutes = require('./src/routes/customerRoutes');
// Register customer routes
app.use('/api/v1/customers', customerRoutes);

// Basic error-handling middleware
app.use((err, req, res, next) => {
    console.error(err);

    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({
        success: false,
        message: err.message || 'Internal server error'
    });
});

app.get('/', (req, res) => {
    res.send('Banking API is running');
});

app.listen(3000, () => {
    console.log("Server is running on port 3000");
});