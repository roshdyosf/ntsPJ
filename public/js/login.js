/* eslint-disable */
exports.login = async (email, password) => {
    try {
        const res = await axios({
            method: 'POST',
            url: `/api/v1/users/login`,
            data: {
                email,
                password
            }
        });
        if (res.data.status === 'success') {
            alert('Logged in successfully!');
            window.setTimeout(() => {
                location.assign('/');
            }, 1500);
        }
    } catch (err) {
        alert(err.response.data.message);
    }
};


exports.logout = async () => {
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

