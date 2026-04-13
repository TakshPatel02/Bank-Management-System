import Transaction from "../models/transaction.model.js";
import Ledger from "../models/ledger.model.js";
import { failedTransactionEmailTemplate, transactionEmailTemplate } from '../utils/email.util.js';
import Account from "../models/account.model.js";

const createTransaction = async (req, res) => {
    try {
        const { fromAccount, toAccount, amount, idempotencyKey } = req.body;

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

        const fromUserAccount = await Account.findById(fromAccount);
        const toUserAccount = await Account.findById(toAccount);

        if (!fromUserAccount || !toUserAccount) {
            return res.status(404).json({
                success: false,
                message: "One or both accounts not found"
            });
        }

        const isTransactionExists = await Transaction.findOne({ idempotencyKey: idempotencyKey });

        if(isTransactionExists){
            if(isTransactionExists.status === "completed"){
                return res.status(200).json({
                    success: true,
                    message: "Transaction already processed successfully",
                    transaction: isTransactionExists
                });
            }

            if(isTransactionExists.status === "pending"){
                return res.status(200).json({
                    success: true,
                    message: "Transaction is already being processed",
                    transaction: isTransactionExists
                });
            }

            if(isTransactionExists.status === "failed"){
                return res.status(200).json({
                    success: true,
                    message: "Previous transaction attempt failed. You can retry the transaction.",
                    transaction: isTransactionExists
                });
            }

            if(isTransactionExists.status === "reversed"){
                return res.status(200).json({
                    success: true,
                    message: "Previous transaction was reversed. You can retry the transaction.",
                    transaction: isTransactionExists
                });
            }
        }

        

    } catch (err) {
        console.error("Error creating transaction:", err);
        return res.status(500).json({
            success: false,
            message: "An error occurred while creating the transaction. Please try again later."
        });
    }
}