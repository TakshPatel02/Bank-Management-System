import mongoose from "mongoose";
import Transaction from "../models/transaction.model.js";
import Ledger from "../models/ledger.model.js";
import sendEmail from '../services/email.service.js';
import { failedTransactionEmailTemplate, transactionEmailTemplate, initialFundTransferEmailTemplate } from '../utils/email.util.js';
import Account from "../models/account.model.js";

const supportsMongoTransactions = () => {
    const topologyType = mongoose.connection?.client?.topology?.description?.type;
    return topologyType === "ReplicaSetWithPrimary" || topologyType === "ReplicaSetNoPrimary" || topologyType === "Sharded";
};

const createMongoSessionIfSupported = async () => {
    if (!supportsMongoTransactions()) {
        return null;
    }

    const session = await mongoose.startSession();
    session.startTransaction();
    return session;
};

const createTransaction = async (req, res) => {
    let session;
    try {
        const { fromAccount, toAccount, amount, idempotencyKey } = req.body;

        // Validating required fields
        if (!fromAccount || !toAccount || !amount || !idempotencyKey) {
            return res.status(400).json({
                success: false,
                message: "Missing required fields: fromAccount, toAccount, amount, and idempotencyKey are all required"
            });
        }

        if (fromAccount === toAccount) {
            return res.status(400).json({
                success: false,
                message: "fromAccount and toAccount cannot be the same"
            });
        }

        if (amount <= 0) {
            return res.status(400).json({
                success: false,
                message: "Transaction amount must be greater than zero"
            });
        }

        const fromUserAccount = await Account.findById(fromAccount).populate('user', 'name email');
        const toUserAccount = await Account.findById(toAccount).populate('user', 'name email');
        console.log("From account found:", fromUserAccount);
        console.log("To account found:", toUserAccount);

        if (!fromUserAccount || !toUserAccount) {
            return res.status(404).json({
                success: false,
                message: "One or both accounts not found"
            });
        }

        // Validate idempotency key to prevent duplicate transactions
        const isTransactionExists = await Transaction.findOne({ idempotencyKey: idempotencyKey });

        if (isTransactionExists) {
            if (isTransactionExists.status === "completed") {
                return res.status(200).json({
                    success: true,
                    message: "Transaction already processed successfully",
                    transaction: isTransactionExists
                });
            }

            if (isTransactionExists.status === "failed") {
                return res.status(200).json({
                    success: true,
                    message: "Previous transaction attempt failed. You can retry the transaction.",
                    transaction: isTransactionExists
                });
            }

            if (isTransactionExists.status === "reversed") {
                return res.status(200).json({
                    success: true,
                    message: "Previous transaction was reversed. You can retry the transaction.",
                    transaction: isTransactionExists
                });
            }
        }

        // Check if both accounts are active before proceeding with the transaction
        if (fromUserAccount.status !== "active" || toUserAccount.status !== "active") {
            return res.status(400).json({
                success: false,
                message: "Both accounts must be active to perform a transaction"
            });
        }

        // Deriving the sender's balance from the ledger
        const senderBalance = await fromUserAccount.getBalance();
        console.log(`Sender's current balance: ${senderBalance}`);

        if (senderBalance < amount) {
            return res.status(400).json({
                success: false,
                message: "Insufficient funds in the sender's account to complete the transaction"
            });
        }

        session = await createMongoSessionIfSupported();
        const dbOptions = session ? { session } : {};

        const [transaction] = await Transaction.create([{
            fromAccount,
            toAccount,
            amount,
            idempotencyKey,
            status: "pending",
        }], dbOptions);

        await Ledger.create([{
            account: fromAccount,
            transactionType: "debit",
            amount,
            transaction: transaction._id,
        }], dbOptions);

        await Ledger.create([{
            account: toAccount,
            transactionType: "credit",
            amount,
            transaction: transaction._id,
        }], dbOptions);

        transaction.status = "completed";
        await transaction.save(dbOptions);

        if (session) {
            await session.commitTransaction();
            session.endSession();
        }

        const transactionEmail = transactionEmailTemplate(fromUserAccount.user.name, toUserAccount.user.name, amount, transaction._id);

        await sendEmail(fromUserAccount.user.email, "Transaction Successful", transactionEmail.text, transactionEmail);
        await sendEmail(toUserAccount.user.email, "Transaction Received", transactionEmail.text, transactionEmail);

        return res.status(201).json({
            success: true,
            message: "Transaction completed successfully",
            transaction
        });

    } catch (err) {
        if (session) {
            if (session.inTransaction()) {
                await session.abortTransaction();
            }
            session.endSession();
        }

        console.error("Error creating transaction:", err);
        return res.status(500).json({
            success: false,
            message: "An error occurred while creating the transaction. Please try again later."
        });
    }
}

const initiateFundTransfer = async (req, res) => {
    let session;
    try {
        const { toAccount, amount, idempotencyKey } = req.body;

        if (!toAccount || !amount || !idempotencyKey) {
            return res.status(400).json({
                success: false,
                message: "Missing required fields: toAccount, amount, and idempotencyKey are all required"
            });
        }

        const toUserAccount = await Account.findById(toAccount).populate('user', 'name email');

        if (!toUserAccount) {
            return res.status(404).json({
                success: false,
                message: "Recipient account not found"
            });
        }

        const isTransactionExists = await Transaction.findOne({ idempotencyKey: idempotencyKey });

        if (isTransactionExists) {
            if (isTransactionExists.status === "completed") {
                return res.status(200).json({
                    success: true,
                    message: "Fund transfer already processed successfully",
                    transaction: isTransactionExists
                });
            }

            if (isTransactionExists.status === "failed") {
                return res.status(200).json({
                    success: true,
                    message: "Previous fund transfer attempt failed. You can retry the transfer.",
                    transaction: isTransactionExists
                });
            }

            if (isTransactionExists.status === "reversed") {
                return res.status(200).json({
                    success: true,
                    message: "Previous fund transfer was reversed. You can retry the transfer.",
                    transaction: isTransactionExists
                });
            }
        }

        if (toUserAccount.status !== "active") {
            return res.status(400).json({
                success: false,
                message: "Recipient account must be active to receive funds"
            });
        }

        const systemAccount = await Account.findOne({ user: req.user.userId });
        console.log("System account found:", systemAccount);

        if (!systemAccount) {
            return res.status(404).json({
                success: false,
                message: "System account not found. Please contact support."
            });
        }

        session = await createMongoSessionIfSupported();
        const dbOptions = session ? { session } : {};

        const [transaction] = await Transaction.create([{
            fromAccount: systemAccount._id,
            toAccount,
            amount,
            idempotencyKey,
            status: "pending",
        }], dbOptions);

        await Ledger.create([{
            account: systemAccount._id,
            transactionType: "debit",
            amount,
            transaction: transaction._id,
        }], dbOptions);

        await Ledger.create([{
            account: toAccount,
            transactionType: "credit",
            amount,
            transaction: transaction._id,
        }], dbOptions);

        transaction.status = "completed";
        await transaction.save(dbOptions);

        if (session) {
            await session.commitTransaction();
            session.endSession();
        }

        const transactionEmail = initialFundTransferEmailTemplate(toUserAccount.user.name, amount);

        await sendEmail(toUserAccount.user.email, "Initial Fund Transfer Received", transactionEmail.text, transactionEmail);

        return res.status(201).json({
            success: true,
            message: "Initial fund transfer completed successfully",
            transaction
        });
 
    } catch (err) {
        if (session) {
            if (session.inTransaction()) {
                await session.abortTransaction();
            }
            session.endSession();
        }

        console.error("Error initiating fund:", err);
        return res.status(500).json({
            success: false,
            message: "An error occurred while initiating the fund. Please try again later."
        })
    }
}

export {
    createTransaction,
    initiateFundTransfer
}