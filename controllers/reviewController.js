const Review = require('../models/reviewModel');

const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/appError');
const factory = require('./handlerFactory');

exports.setTourUserIds = (req, res, next) => {
    if (!req.body.tour) req.body.tour = req.params.tourId;
    if (!req.body.user) req.body.user = req.user.id;
    next();
};
exports.validReview = (req, res, next) => {
    if (req.user.bookings.includes(req.body.tour)) {
        return next();
    }
    return res.status(403).json({
        status: 'fail',
        message: 'You are not allowed to review this tour'
    })
}

exports.checkExistingReview = catchAsync(async (req, res, next) => {
    const existingReview = await Review.findOne({
        tour: req.body.tour,
        user: req.body.user
    });

    if (existingReview) {
        return next(new AppError('You have already reviewed this tour. You can update your existing review instead.', 400));
    }
    next();
});

exports.getAllReviews = factory.getAll(Review);
exports.getReview = factory.getOne(Review);
exports.createReview = factory.createOne(Review);
exports.updateReview = factory.updateOne(Review);
exports.deleteReview = factory.deleteOne(Review);