import Account from "../models/account.model.js";

const createAccount = async (req, res) => {
    try {
        const { currency } = req.body;
        const user = req.user;

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "User information is missing. Please log in to create an account."
            });
        }

        const newAccount = await Account.create({
            user: user.userId,
            currency: currency || "INR" // Default to "INR" if currency is not provided
        });

        return res.status(201).json({
            success: true,
            message: "Account created successfully",
            account: newAccount
        });

    } catch (err) {
        console.error("Error creating account:", err);
        return res.status(500).json({
            success: false,
            message: "An error occurred while creating the account. Please try again later."
        })
    }
}

export { 
    createAccount
}