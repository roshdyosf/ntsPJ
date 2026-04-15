/* eslint-disable */ /* eslint-disable */ var $2182bd3af7eff4ff$export$596d806903d1f59e;
var $2182bd3af7eff4ff$export$a0973bcfe11b05c9;
$2182bd3af7eff4ff$export$596d806903d1f59e = async (email, password)=>{
    try {
        const res = await axios({
            method: 'POST',
            url: `/api/v1/users/login`,
            data: {
                email: email,
                password: password
            }
        });
        if (res.data.status === 'success') {
            alert('Logged in successfully!');
            window.setTimeout(()=>{
                location.assign('/');
            }, 1500);
        }
    } catch (err) {
        alert(err.response.data.message);
    }
};
$2182bd3af7eff4ff$export$a0973bcfe11b05c9 = async ()=>{
    try {
        const res = await axios({
            method: 'GET',
            url: `/api/v1/users/logout`
        });
        if (res.data.status === 'successfully logged out') location.replace('/');
    } catch (err) {
        console.log(err);
        alert('Error logging out! Try again.');
    }
};


var $691131ff80032412$require$login = $2182bd3af7eff4ff$export$596d806903d1f59e;
var $691131ff80032412$require$logout = $2182bd3af7eff4ff$export$a0973bcfe11b05c9;
/* eslint-disable */ var $fc2892257a9a50b3$export$f558026a994b6051;
$fc2892257a9a50b3$export$f558026a994b6051 = async (data, type)=>{
    try {
        const url = type === 'password' ? '/api/v1/users/updateMyPassword' : '/api/v1/users/updateMe';
        const res = await axios({
            method: 'PATCH',
            url: url,
            data: data
        });
        if (res.data.status === 'success') alert('Updated successfully!');
    } catch (err) {
        alert(err.response.data.message);
    }
};


var $691131ff80032412$require$updateSettings = $fc2892257a9a50b3$export$f558026a994b6051;
/* eslint-disable */ // Guard against multiple loads
if (window.stripeLoaded) {
    // Already loaded, skip initialization
    if (typeof window.bookTour === 'function') ;
    else // Define bookTour if it doesn't exist yet (shouldn't happen)
    window.bookTour = function() {
        console.warn('Stripe bookTour was accessed before full initialization');
    };
} else {
    window.stripeLoaded = true;
    (function() {
        let stripe = null;
        const getStripe = ()=>{
            if (typeof Stripe === 'undefined') {
                console.error('Stripe library not loaded');
                return null;
            }
            if (!stripe) stripe = Stripe('pk_test_51TGABDJ9tbq5TkD5XpMoPGb8QUcSzbNaqHThKMTm811UP0uoMwQxQ8rOopkhuaBEyIBDk5g3IebG5DLQSwOkQtyy00MUsZo0xp');
            return stripe;
        };
        const bookTour = async (tourId)=>{
            try {
                const stripeInstance = getStripe();
                if (!stripeInstance) {
                    alert('Stripe is not loaded. Please refresh the page.');
                    return;
                }
                // 1) Get checkout session from API
                const session = await axios(`/api/v1/bookings/checkout-session/${tourId}`);
                // 2) Create checkout form + charge credit card
                await stripeInstance.redirectToCheckout({
                    sessionId: session.data.session.id
                });
            } catch (err) {
                console.log(err);
                alert('An error occurred while booking the tour. Please try again.');
            }
        };
        // Expose to global scope
        if (typeof window !== 'undefined') window.bookTour = bookTour;
    })();
}


const $691131ff80032412$var$loginForm = document.querySelector('.form--login');
const $691131ff80032412$var$logoutBtn = document.querySelector('.nav__el--logout');
const $691131ff80032412$var$updatePasswordForm = document.querySelector('.form-user-settings');
const $691131ff80032412$var$updateMeForm = document.querySelector('.form-user-data');
const $691131ff80032412$var$bookBtn = document.getElementById('book-tour');
if ($691131ff80032412$var$updateMeForm) {
    console.log("update user data");
    $691131ff80032412$var$updateMeForm.addEventListener('submit', (e)=>{
        e.preventDefault();
        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        $691131ff80032412$require$updateSettings({
            name: name,
            email: email
        }, 'data');
    });
}
if ($691131ff80032412$var$updatePasswordForm) {
    console.log("update user password");
    $691131ff80032412$var$updatePasswordForm.addEventListener('submit', async (e)=>{
        //document.querySelector('.btn--save-password').textContent = 'Updating...';
        e.preventDefault();
        const currentPassword = document.getElementById('password-current').value;
        const newPassword = document.getElementById('password').value;
        const newPasswordConfirm = document.getElementById('password-confirm').value;
        console.log("update password data: ", currentPassword, newPassword, newPasswordConfirm);
        await $691131ff80032412$require$updateSettings({
            currentPassword: currentPassword,
            newPassword: newPassword,
            newPasswordConfirm: newPasswordConfirm
        }, 'password');
        document.querySelector('.btn--save-password').textContent = 'Save password';
        document.getElementById('password-current').value = '';
        document.getElementById('password').value = '';
        document.getElementById('password-confirm').value = '';
    });
}
if ($691131ff80032412$var$loginForm) $691131ff80032412$var$loginForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    $691131ff80032412$require$login(email, password);
});
if (document.querySelector('.nav__el--logout')) document.querySelector('.nav__el--logout').addEventListener('click', $691131ff80032412$require$logout);
if ($691131ff80032412$var$logoutBtn) $691131ff80032412$var$logoutBtn.addEventListener('click', $691131ff80032412$require$logout);
if ($691131ff80032412$var$bookBtn) $691131ff80032412$var$bookBtn.addEventListener('click', (e)=>{
    e.target.textContent = 'Processing...';
    const { tourId: tourId } = e.target.dataset;
    window.bookTour(tourId);
});


//# sourceMappingURL=index.js.map
