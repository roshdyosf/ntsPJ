const AppError = require('../utils/appError');
// Handle different kinds of errors


// Cast Error
const handelCastErrorDB = err => new AppError(`Invalid ${err.path}: ${err.value}.`, 400);
// Duplicate field error
const handelDuplicateFieldsDB = err => {
    // Handle compound index duplicates (e.g., tour_1_user_1)
    if (err.keyPattern && err.keyPattern.tour && err.keyPattern.user) {
        return new AppError('You have already reviewed this tour. You can update your existing review instead.', 400);
    }

    // Handle simple field duplicates
    const value = err.errmsg.match(/(["'])(\\?.)*?\1/)[0];
    const message = `Duplicate field value: ${value}. Please use another value!`;
    return new AppError(message, 400);
}
// Validation Error
const handelValidationErrorDB = err => {
    const errors = Object.values(err.errors).map(el => el.message);
    const message = `Invalid input data. ${errors.join('. ')}`;
    return new AppError(message, 400);
}
/// JWT Errors
const handleJWTError = () => new AppError('Invalid token. Please log in again!', 401);


const handleJWTExpiredError = () => new AppError('Your token has expired! Please log in again.', 401);

const sendErrorDev = (err, req, res) => {
    if (req.originalUrl.startsWith('/api')) {
        return res.status(err.statusCode).json({
            status: err.status,
            error: err,
            message: err.message,
            stack: err.stack,
            isOperational: err.isOperational || false

        });
    }
    return res.status(err.statusCode).render('error', {
        title: 'Something went wrong!',
        msg: err.message
    });

}

const sendErrorProd = (err, req, res) => {
    if (req.originalUrl.startsWith('/api')) {
        // Operational, trusted error: send message to client
        if (err.isOperational) {
            return res.status(err.statusCode).json({
                status: err.status,
                message: err.message,
                isOperational: err.isOperational || false
            });
            // Programming or other unknown error: don't leak error details
        }

        return res.status(500).json({
            status: 'error',
            message: 'Something went very wrong!',
            isOperational: err.isOperational || false

        });

    } if (err.isOperational) {
        return res.status(err.statusCode).render('error', {
            title: 'Something went wrong!',
            msg: err.message
        });
    }
    // Programming or other unknown error: don't leak error details

    return res.status(500).render('error', {
        title: 'Something went very wrong!',
        msg: 'Please try again later.'
    });


}


module.exports = (err, req, res, next) => {

    // Set default values for errors not created by AppError
    err.statusCode = err.statusCode || 500;
    err.status = err.status || 'error';

    if (process.env.NODE_ENV === 'development') {
        sendErrorDev(err, req, res);
    }
    else if (process.env.NODE_ENV === 'production') {
        // let error = err;
        // let error = { ...err };
        //let error = Object.assign(err);
        let error = Object.create(Object.getPrototypeOf(err), Object.getOwnPropertyDescriptors(err));
        if (error.name === 'CastError') error = handelCastErrorDB(error);
        if (error.code === 11000) error = handelDuplicateFieldsDB(error);
        if (error.name === 'ValidationError') error = handelValidationErrorDB(error);
        if (error.name === 'JsonWebTokenError') error = handleJWTError();
        if (error.name === 'TokenExpiredError') error = handleJWTExpiredError();
        sendErrorProd(error, req, res);
    }
    else {
        // Fallback for other environments
        res.status(err.statusCode).json({
            status: err.status,
            message: err.message,
            isOperational: err.isOperational || false

        });
    }
}