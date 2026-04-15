const { log } = require('console');

const dotenv = require('dotenv');

const mongoose = require('mongoose');

dotenv.config();

process.on('uncaughtException', err => {
    log('UNCAUGHT EXCEPTION! Shutting down...');
    log(err.name, err.message);
    process.exit(1);
});

const app = require('./app');


if (!process.env.DATABASE_URL) {
    log('ERROR: DATABASE_URL environment variable is not set. Exiting.');
    process.exit(1);
}
const DB = process.env.DATABASE_URL.replace('<db_password>', process.env.PASSWORD || '');

mongoose.connect(DB, {
    family: 4,
},).then(() => {
    log('DB connection successful');
});
const port = process.env.PORT || 3000;

const server = app.listen(port, () => {
    log(`Server is running on port ${port}`);
});

// Run a quick email transporter verification on startup (non-blocking)

process.on('unhandledRejection', err => {

    log('UNHANDLED REJECTION! Shutting down...')
    log(err.name, err.message);
    server.close(() => {
        log('Server closed');
        process.exit(1);
    });

});