import { Schema, model } from "mongoose";

const userSchema = new Schema({
    email:{
        type: String,
        required: [true, "Email is required"],
        trim: true, // Removes whitespace from both ends of the string
        lowercase: true, // converts the email to lowercase
        unique: true,
        match: [/^[A-Z0-9._%+-]+@([A-Z0-9-]+\.)+[A-Z]{2,4}$/i, "Please enter a valid email address"]
    },
    name:{
        type: String,
        required: [true, "Name is required for creating an account"],
    },
    password:{
        type: String,
        required: [true, "Password is required for creating an account"],
        minlength: [6, "Password must be at least 6 characters long"],
        select: false // This will prevent the password from being returned in queries by default
    },
    systemUser:{
        type: Boolean,
        default: false,
        immutable: true, // This field cannot be changed after the user is created
        select: false // This will prevent the systemUser field from being returned in queries by default
    }
}, {timestamps: true});

const User = model("User", userSchema);

export default User;