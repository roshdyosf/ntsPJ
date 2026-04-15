/* eslint-disable */
const { login, logout } = require('./login.js');
const { updateSettings } = require('./updateSettings.js');
require('./stripe.js');

const loginForm = document.querySelector('.form--login');

const logoutBtn = document.querySelector('.nav__el--logout');

const updatePasswordForm = document.querySelector('.form-user-settings');

const updateMeForm = document.querySelector('.form-user-data');

const bookBtn = document.getElementById('book-tour');

if (updateMeForm) {
    console.log("update user data");

    updateMeForm.addEventListener('submit', e => {
        e.preventDefault();
        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        updateSettings({ name, email }, 'data');
    });
}

if (updatePasswordForm) {
    console.log("update user password");

    updatePasswordForm.addEventListener('submit', async e => {
        //document.querySelector('.btn--save-password').textContent = 'Updating...';
        e.preventDefault();
        const currentPassword = document.getElementById('password-current').value;
        const newPassword = document.getElementById('password').value;
        const newPasswordConfirm = document.getElementById('password-confirm').value;
        console.log("update password data: ", currentPassword, newPassword, newPasswordConfirm);

        await updateSettings({ currentPassword, newPassword, newPasswordConfirm }, 'password');

        document.querySelector('.btn--save-password').textContent = 'Save password';

        document.getElementById('password-current').value = '';
        document.getElementById('password').value = '';
        document.getElementById('password-confirm').value = '';
    });
}

if (loginForm) {
    loginForm.addEventListener('submit', e => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        login(email, password);
    });
}
if (document.querySelector('.nav__el--logout')) {
    document.querySelector('.nav__el--logout').addEventListener('click', logout);
}
if (logoutBtn) {
    logoutBtn.addEventListener('click', logout);
}

if (bookBtn) {
    bookBtn.addEventListener('click', e => {
        e.target.textContent = 'Processing...';
        const { tourId } = e.target.dataset;
        window.bookTour(tourId);
    });
}
