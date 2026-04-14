const welcomeEmailTemplate = (name) => {
    return `
        <h1>Welcome to Bank Management System, ${name}!</h1>
        <p>Thank you for registering with us. We're excited to have you on board!</p>
        <p>If you have any questions or need assistance, feel free to reach out to our support team.</p>
        <p>Best regards,<br/>The Bank Management System Team</p>
    `;
}

const transactionEmailTemplate = (name, toAccount, amount, type) => {
    return `
        <h1>Transaction Alert for ${name}</h1>
        <p>We wanted to let you know that a ${type} transaction of ₹${amount} has been made to your account ending with ${toAccount.slice(-4)}.</p>
        <p>If you did not authorize this transaction, please contact our support team immediately.</p>
        <p>Best regards,<br/>The Bank Management System Team</p>
    `;
}

const failedTransactionEmailTemplate = (name, toAccount, amount, type) => {
    return `
        <h1>Failed Transaction Alert for ${name}</h1>
        <p>We wanted to let you know that a ${type} transaction of ₹${amount} to your account ending with ${toAccount.slice(-4)} has failed.</p>
        <p>Please check your account balance and try again. If you continue to experience issues, contact our support team for assistance.</p>
        <p>Best regards,<br/>The Bank Management System Team</p>
    `;
}

const initialFundTransferEmailTemplate = (name, amount) => {
    return `
        <h1>Initial Fund Transfer Alert for ${name}</h1>
        <p>We wanted to let you know that an initial fund transfer of ₹${amount} has been made to your account.</p>
        <p>If you did not authorize this transaction, please contact our support team immediately.</p>
        <p>Best regards,<br/>The Bank Management System Team</p>
    `;
}

export { 
    welcomeEmailTemplate, 
    transactionEmailTemplate, 
    failedTransactionEmailTemplate,
    initialFundTransferEmailTemplate 
};