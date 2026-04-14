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

const getAccountBalance = async (req, res) => {
    try {
        const { accountId } = req.params;

        const account = await Account.findById(accountId);

        if (!account) {
            return res.status(404).json({
                success: false,
                message: "Account not found. Please check the account ID and try again."
            });
        }

        const balance = await account.getBalance();

        return res.status(200).json({
            success: true,
            balance: balance
        });

    } catch (err) {
        console.error("Error fetching account balance:", err);
        return res.status(500).json({
            success: false,
            message: "An error occurred while fetching the account balance. Please try again later."
        })
    }
}

const getAllAccountsForUser = async (req, res) => {
    try {
        const user = req.user;

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "User information is missing. Please log in to view accounts."
            });
        }

        const accounts = await Account.find({ user: user.userId });

        return res.status(200).json({
            success: true,
            accounts: accounts
        });

    } catch (err) {
        console.error("Error fetching accounts for user:", err);
        return res.status(500).json({
            success: false,
            message: "An error occurred while fetching accounts for the user. Please try again later."
        })
    }
}

export {
    createAccount,
    getAccountBalance,
    getAllAccountsForUser
}