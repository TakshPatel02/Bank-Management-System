import { Schema, model, trusted } from 'mongoose';

const ledgerSchema = new Schema({
    account: {
        type: Schema.Types.ObjectId,
        ref: "Account",
        required: [true, "Ledger entry must be associated with an account"],
        index: true,
        immutable: true
    },
    amount: {
        type: Number,
        required: [true, "Ledger entry must have an amount"],
        immutable: true
    },
    transaction: {
        type: Schema.Types.ObjectId,
        ref: "Transaction",
        required: [true, "Ledger entry must be associated with a transaction"],
        index: true,
        immutable: true
    },
    transactionType: {
        type: String,
        enum: {
            values: ["debit", "credit"],
            message: "Transaction type must be either debit or credit"
        },
        required: [true, "Ledger entry must have a transaction type"],
        immutable: true
    }
}, { timestamps: true });

function preventLedgerModification(){
    throw new Error("Ledger entries are immutable and cannot be modified after creation.");
}

// Apply the pre middleware to prevent updates to ledger entries after they are created. This ensures the immutability of ledger entries, which is crucial for maintaining an accurate and tamper-proof financial record.
ledgerSchema.pre('findOneAndUpdate', preventLedgerModification);
ledgerSchema.pre('updateOne', preventLedgerModification);
ledgerSchema.pre('deleteOne', preventLedgerModification);
ledgerSchema.pre('remove', preventLedgerModification);
ledgerSchema.pre('deleteMany', preventLedgerModification);
ledgerSchema.pre('updateMany', preventLedgerModification);
ledgerSchema.pre("findOneAndDelete", preventLedgerModification);
ledgerSchema.pre("findOneAndReplace", preventLedgerModification);

const Ledger = model("Ledger", ledgerSchema);

export default Ledger;