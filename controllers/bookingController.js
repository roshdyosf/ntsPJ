const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/appError');
const Tour = require('../models/tourModel');
const Booking = require('../models/bookingModel');
const User = require('../models/userModel');
const handlerFactory = require('./handlerFactory');

exports.getCheckoutSession = catchAsync(async (req, res, next) => {
    //get the checked tour
    const tour = await Tour.findById(req.params.tourId);

    if (!stripe) return next(new AppError('Payment processing is not configured on the server.', 500));

    // create checkout session

    const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        //for test purposes
        success_url: `${req.protocol}://${req.get('host')}/?tour=${req.params.tourId}&user=${req.user.id}&price=${tour.price}`,
        cancel_url: `${req.protocol}://${req.get('host')}/`,
        customer_email: req.user.email,
        client_reference_id: req.params.tourId,
        mode: 'payment',
        line_items: [
            {
                price_data: {
                    currency: 'usd',
                    unit_amount: tour.price * 100, // Amount in cents
                    product_data: {
                        name: `${tour.name} Tour`,
                        description: tour.summary,
                        images: [`${req.protocol}://${req.get('host')}/img/tours/${tour.imageCover}`],
                    },
                },
                quantity: 1,
            },
        ],
    })

    res.status(200).json({
        status: 'success',
        session
    })

});

exports.createBookingCheckout = catchAsync(async (req, res, next) => {
    // this is only TEMPORARY, because the stripe webhook is not working yet.
    const { tour, user, price } = req.query;
    if (!tour && !user && !price) return next();
    await Booking.create({ tour, user, price });
    await User.findByIdAndUpdate(user, { $push: { bookings: tour } });
    res.redirect(req.originalUrl.split('?')[0]);
});

exports.getAllBookings = handlerFactory.getAll(Booking);

exports.getBooking = handlerFactory.getOne(Booking);

exports.deleteBooking = handlerFactory.deleteOne(Booking);

exports.updateBooking = handlerFactory.updateOne(Booking);

exports.createBooking = handlerFactory.createOne(Booking);