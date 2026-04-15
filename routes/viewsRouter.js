const express = require('express')

const { getOverview, getTour, login, getAccount, getMyTours } = require('../controllers/viewsController');

const { isLoggedIn, protect } = require('../controllers/authController');

const { createBookingCheckout } = require('../controllers/bookingController');

const router = express.Router();


//temp middleware "createBookingCheckout"
router.get('/', createBookingCheckout, isLoggedIn, getOverview);
router.get('/tour/:slug', isLoggedIn, getTour);
router.get('/login', isLoggedIn, login)
router.get('/me', protect, getAccount);
router.get('/my-tours', protect, getMyTours);

module.exports = router;