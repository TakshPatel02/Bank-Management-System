import { Schema, model } from "mongoose";
import Ledger from "./ledger.model.js";

const accountSchema = new Schema({
    user: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: [true, "Account must be associated with a user"],
        index: true // Adding an index for faster lookups by user
    },
    status: {
        enum: {
            values: ["active", "frozen", "suspended"],
            message: "Status must be either active, frozen, or suspended"
        },
        type: String,
        default: "active"
    },
    currency: {
        type: String,
        required: [true, "Currency is required for creating an account"],
        default: "INR",
    },
}, { timestamps: true });

accountSchema.index({ user: 1, status: 1 }); // Compound index to optimize queries filtering by user and status

accountSchema.methods.getBalance = async function () {
    const balance = await Ledger.aggregate([
        { $match: { account: this._id } },
        {
            $group: {
                _id: null, // Grouping by null since we want a single result for the entire account
                totalDebits: {
                    $sum: {
                        $cond: [
                            { $eq: ["$transactionType", "debit"] },
                            "$amount",
                            0
                        ]
                    }
                },
                totalCredits: {
                    $sum: {
                        $cond: [
                            { $eq: ["$transactionType", "credit"] },
                            "$amount",
                            0
                        ]
                    }
                }
            }
        },
        {
            $project: {
                _id: 0,
                balance: { $subtract: ["$totalCredits", "$totalDebits"] }
            }
        }
    ]);

    if (balance.length === 0) {
        return 0; // No transactions found, balance is zero
    }

    return balance[0].balance; // Return the calculated balance
}

const Account = model("Account", accountSchema);

export default Account;