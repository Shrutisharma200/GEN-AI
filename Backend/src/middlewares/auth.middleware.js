const jwt = require("jsonwebtoken")
const tokenBlacklistModel = require("../model/blacklist.model")

async function authUser(req, res, next) {
    try {
        const token = req.cookies?.token

        if (!token) {
            return res.status(401).json({
                message: "Token not provided."
            })
        }

        const isTokenBlackListed = await tokenBlacklistModel.findOne({
            token
        })

        if (isTokenBlackListed) {
            return res.status(401).json({
                message: "Token is invalid."
            })
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        req.user = decoded

        next()

    } catch (err) {
        if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
            return res.status(401).json({
                message: "Invalid or expired token."
            })
        }

        next(err)
    }
}

module.exports = { authUser }