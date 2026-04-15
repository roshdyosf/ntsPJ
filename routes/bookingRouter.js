const express = require('express');
const { protect, restrictTo } = require('../controllers/authController');
const { getCheckoutSession, getAllBookings, updateBooking, getBooking, deleteBooking, createBooking } = require('../controllers/bookingController');

const router = express.Router();

router.use(protect);
router.get('/checkout-session/:tourId', restrictTo('user'), getCheckoutSession);


router.use(restrictTo('admin', 'lead-guide'));
// admin routes
router.route
    ('/:id')
    .patch(updateBooking)
    .get(getBooking)
    .delete(deleteBooking)
    .post(createBooking);
router.get('/all-payments', getAllBookings);



module.exports = router;