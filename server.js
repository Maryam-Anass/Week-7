const express = require('express');
// Changed to a relative path so it's portable
const AppError = require('/Error-Handling/utiles/ErrorApp.js'); 
const app = express();

app.use(express.json());

// Mock Database
const users = [{ id: 1, name: 'Ahmed' }];

// 1. ASYNC ROUTE (The "Happy Path" + Managed Errors)
app.get('/api/users/:id', async (req, res, next) => {
    try {
        const user = users.find(u => u.id === parseInt(req.params.id));

        if (!user) {
            // Correctly forwards the 404 error to the global handler
            return next(new AppError('User not found', 404));
        }

        // Logic will be added here by the presenter
        res.status(200).json({
            status: 'success',
            data: user
        });
    } catch (err) {
        // Catches unexpected async errors (e.g., DB connection loss)
        next(err);
    }
});

// 2. UNHANDLED ROUTES MITIGATION
// Fixed: Changed to app.all('*') to explicitly catch all unhandled methods/routes
app.all('*path', (req, res, next) => {
    next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

// 3. GLOBAL ERROR HANDLING MIDDLEWARE
app.use((err, req, res, next) => {
    err.statusCode = err.statusCode || 500;
    err.status = err.status || 'error';

    res.status(err.statusCode).json({
        status: err.status,
        message: err.message,
        // Pro-tip for presentations: You could add stack trace here conditionally
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));