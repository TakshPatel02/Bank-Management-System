const welcomeEmailTemplate = (name) => {
    return `
        <h1>Welcome to Bank Management System, ${name}!</h1>
        <p>Thank you for registering with us. We're excited to have you on board!</p>
        <p>If you have any questions or need assistance, feel free to reach out to our support team.</p>
        <p>Best regards,<br/>The Bank Management System Team</p>
    `;
}

export { welcomeEmailTemplate };