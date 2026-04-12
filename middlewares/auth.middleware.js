import jwt from 'jsonwebtoken';

const isAuthenticated = (req, res, next) => {
    try {
        const token = req.cookies.token || req.headers['authorization']?.split(' ')[1]; // Check for token in cookies or Authorization header

        if(!token){
            return res.status(401).json({
                success: false,
                message: "Unauthorized: No token provided"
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
        res.status(500).json({
            success: false,
            message: "An error occurred while authenticating the user"
        })
    }
}

export default isAuthenticated;