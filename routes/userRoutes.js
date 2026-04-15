const express = require('express');

const router = express.Router();
const { getAllUsers, getUser, updateUser, deleteUser, updateMe, deleteMe, getMe, uploadUserPhoto, resizeUserPhoto } = require('../controllers/userController');
const { forgotPassword, resetPassword, updatePassword, protect, signup, login, restrictTo, logout } = require('../controllers/authController');



// Authentication routes
router.post('/signup', signup)
router.post('/login', login)
router.get('/logout', logout);
router.post('/forgotPassword', forgotPassword);
router.patch('/resetPassword/:token', resetPassword);




// Protect all routes after this middleware
router.use(protect);
router.patch('/updateMyPassword', updatePassword);
router.patch('/updateMe', uploadUserPhoto, resizeUserPhoto, updateMe);
router.delete('/deleteMe', deleteMe);
router.get('/me', getMe, getUser);


router.use(restrictTo('admin'));
router
    .route('/')
    .get(getAllUsers)

router
    .route('/:id')
    .get(getUser)
    .patch(updateUser)
    .delete(deleteUser);



module.exports = router;