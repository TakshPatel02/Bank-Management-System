import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';

const isAuthenticated = async (req, res, next) => {
    try {
        const token = req.cookies.token || req.headers['authorization']?.split(' ')[1]; // Check for token in cookies or Authorization header

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized: No token provided"
            });
        }

        const blacklistedToken = await Blacklist.findOne({ token });

        if (blacklistedToken) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized: Token has been blacklisted"
            });
        }

        jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
            if (err) {
                return res.status(401).json({
                    success: false,
                    message: "Unauthorized: Invalid token"
                });
            }

            req.user = decoded; // Attach the decoded token payload to the request object
            next();
        })

    } catch (err) {
        console.error('Error authenticating user:', err);
        return res.status(500).json({
            success: false,
            message: "An error occurred while authenticating the user"
        })
    }
}

const isSystemUser = async (req, res, next) => {
    try {
        const token = req.cookies.token || req.headers['authorization']?.split(' ')[1]; // Check for token in cookies or Authorization header

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized: No token provided"
            });
        }

        const blacklistedToken = await Blacklist.findOne({ token });

        if (blacklistedToken) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized: Token has been blacklisted"
            });
        }

        jwt.verify(token, process.env.JWT_SECRET, async (err, decoded) => {
            if (err) {
                return res.status(401).json({
                    success: false,
                    message: "Unauthorized: Invalid token"
                });
            }

            const user = await User.findById(decoded.userId).select('+systemUser');

            if (!user || !user.systemUser) {
                return res.status(403).json({
                    success: false,
                    message: "Forbidden: You do not have the necessary permissions to access this resource"
                });
            }

            req.user = decoded;

            next();
        })

    } catch (err) {
        console.error('Error checking system user:', err);
        return res.status(500).json({
            success: false,
            message: "An error occurred while checking system user privileges"
        })
    }
}

export {
    isAuthenticated,
    isSystemUser
};