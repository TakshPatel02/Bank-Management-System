import { Schema, model } from "mongoose";

const transactionSchema = new Schema({
    fromAccount: {
        type: Schema.Types.ObjectId,
        ref: "Account",
        required: [true, "Transaction must have a source account"],
        index: true
    },
    toAccount: {
        type: Schema.Types.ObjectId,
        ref: "Account",
        required: [true, "Transaction must have a destination account"],
        index: true
    },
    status: {
        type: String,
        enum: {
            values: ["pending", "completed", "failed", "reversed"],
            message: "Status must be either pending, completed, failed, or reversed"
        },
        default: "pending",
    },
    amount: {
        type: Number,
        required: [true, "Transaction amount is required"],
        min: [0.1, "Transaction amount cannot be negative"]
    },
    idempotencyKey: {
        type: String,
        required: [true, "Idempotency key is required for transaction processing"],
        unique: true,
        index: true
    }
}, { timestamps: true });

const Transaction = model("Transaction", transactionSchema);

export default Transaction;