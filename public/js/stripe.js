/* eslint-disable */

// Guard against multiple loads
if (window.stripeLoaded) {
    // Already loaded, skip initialization
    if (typeof window.bookTour === 'function') {
        // bookTour already exists, no need to reinitialize
    } else {
        // Define bookTour if it doesn't exist yet (shouldn't happen)
        window.bookTour = function () {
            console.warn('Stripe bookTour was accessed before full initialization');
        };
    }
} else {
    window.stripeLoaded = true;

    (function () {
        let stripe = null;

        const getStripe = () => {
            if (typeof Stripe === 'undefined') {
                console.error('Stripe library not loaded');
                return null;
            }
            if (!stripe) {
                stripe = Stripe('pk_test_51TGABDJ9tbq5TkD5XpMoPGb8QUcSzbNaqHThKMTm811UP0uoMwQxQ8rOopkhuaBEyIBDk5g3IebG5DLQSwOkQtyy00MUsZo0xp');
            }
            return stripe;
        };

        const bookTour = async (tourId) => {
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
        if (typeof window !== 'undefined') {
            window.bookTour = bookTour;
        }
    })();
}