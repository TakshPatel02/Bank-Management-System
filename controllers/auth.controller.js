import bcrypt from 'bcrypt';
import User from "../models/user.model.js";
import { generateToken } from "../utils/token.util.js";
import { welcomeEmailTemplate } from "../utils/email.util.js";
import sendEmail from "../services/email.service.js";
import Blacklist from '../models/blacklist.model.js';

const registerUser = async (req, res) => {
    try {
        const { email, name, password } = req.body;

        // Check if the user already exists
        const existingUser = await User.findOne({
            email
        });

        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: "User with this email already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        // Create a new user
        const newUser = await User.create({
            email,
            name,
            password: hashedPassword
        });

        const token = generateToken({
            userId: newUser._id,
            email: newUser.email,
            name: newUser.name,
        });

        res.cookie('token', token);

        await sendEmail(
            newUser.email,
            "Welcome to Bank Management System",
            `Hello ${newUser.name}, welcome to our Bank Management System!`,
            welcomeEmailTemplate(newUser.name)
        );

        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: {
                userId: newUser._id,
                token: token
            }
        });


    } catch (err) {
        console.error('Error registering user:', err);
        return res.status(500).json({
            success: false,
            message: "An error occurred while registering the user"
        });
    }
}

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        const user = await User.findOne({ email }).select('+password');

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            return res.status(400).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const token = generateToken({
            userId: user._id,
            email: user.email,
            name: user.name,
        });

        res.cookie('token', token);

        return res.status(201).json({
            success: true,
            message: "User logged in successfully",
            data: {
                userId: user._id,
                token: token
            }
        });

    } catch (err) {
        console.error('Error logging in user:', err);
        return res.status(500).json({
            success: false,
            message: "An error occurred while logging in the user"
        })
    }
}

const logoutUser = async (req, res) => {
    try {
        const token = req.cookies.token || req.headers.authorization?.split(' ')[1];

        if (!token) {
            return res.status(400).json({
                success: false,
                message: "No token provided for logout"
            });
        }

        res.clearCookie('token');

        await Blacklist.create({ token: token });

        return res.status(200).json({
            success: true,
            message: "User logged out successfully"
        });

    } catch (err) {
        console.error('Error logging out user:', err);
        return res.status(500).json({
            success: false,
            message: "An error occurred while logging out the user"
        })
    }
}

export {
    registerUser,
    loginUser,
    logoutUser
}