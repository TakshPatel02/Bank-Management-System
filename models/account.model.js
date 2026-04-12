import { Schema, model } from "mongoose";

const accountSchema = new Schema({
    user:{
        type: Schema.Types.ObjectId,
        ref: "User",
        required: [true, "Account must be associated with a user"],
        index: true // Adding an index for faster lookups by user
    },
    status:{
        enum: {
            values: ["active", "frozen", "suspended"],
            message: "Status must be either active, frozen, or suspended"
        },
        type: String,
        default: "active"
    },
    currency:{
        type: String,
        required: [true, "Currency is required for creating an account"],
        default: "INR",
    },
}, {timestamps: true});

accountSchema.index({ user: 1, status: 1 }); // Compound index to optimize queries filtering by user and status

const Account = model("Account", accountSchema);

export default Account;