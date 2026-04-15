const express = require('express');

const router = express.Router({ mergeParams: true });

const { protect, restrictTo } = require('../controllers/authController');

const { getAllReviews, getReview, createReview, deleteReview, setTourUserIds, updateReview, validReview, checkExistingReview } = require('../controllers/reviewController');


router.use(protect);

router.route('/')
    .get(getAllReviews)
    .post(
        restrictTo('user'),
        validReview,
        setTourUserIds,
        checkExistingReview,
        createReview)


router.route('/:id')
    .get(getReview)
    .delete(restrictTo('user', 'admin'),
        deleteReview)
    .patch(restrictTo('user', 'admin'),
        updateReview);
module.exports = router;