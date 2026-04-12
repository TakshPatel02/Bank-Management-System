import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth:{
        type: 'OAuth2',
        user: process.env.GOOGLE_USER,
        clientId: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        refreshToken: process.env.GOOGLE_REFRESH_TOKEN
    }
});

transporter.verify((err, success) => {
    if(err){
        console.error('Error setting up email transporter:', err);
    } else {
        console.log('Email transporter is ready to send messages');
    }
});

const sendEmail = async(to, subject, text, html) => {
    try{
        const mailInfo = await transporter.sendMail({
            from: process.env.GOOGLE_USER,
            to,
            subject,
            text,
            html
        });

        console.log('Email sent successfully:', mailInfo);
        console.log('Preview URL:', nodemailer.getTestMessageUrl(mailInfo));

    } catch(err){
        console.error('Error sending email:', err);
    }
}

export default sendEmail;