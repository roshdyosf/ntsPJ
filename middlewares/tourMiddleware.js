const { log } = require('console');

exports.aliasTopTours = async (req, res, next) => {

    req.queryTopT = {
        limit: '5',
        sort: '-ratingsAverage,price',
        fields: 'name,price,ratingsAverage,summary,difficulty',
        ...req.query,
    }

    log("in middleware", req.queryTopT);

    next();
}

