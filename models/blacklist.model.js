import { Schema, model } from "mongoose";

const blacklistSchema = new Schema({
    token: {
        type: String,
        required: [true, "Token is required to blacklist"],
        unique: true,
    },
}, { timestamps: true });

blacklistSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 7 }); // Automatically remove blacklisted tokens after 7 days

const Blacklist = model("Blacklist", blacklistSchema);

export default Blacklist;