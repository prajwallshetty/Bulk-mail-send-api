import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

export async function POST(req: Request) {
    try {
        const { emails, subject, body } = await req.json();

        if (!emails || !Array.isArray(emails) || emails.length === 0) {
            return NextResponse.json(
                { error: "Missing or invalid emails array." },
                { status: 400 }
            );
        }

        if (!subject || !body) {
            return NextResponse.json(
                { error: "Subject and body are required." },
                { status: 400 }
            );
        }

        // SMTP ENV VARIABLES
        const smtpHost = process.env.SMTP_HOST;
        const smtpPort = process.env.SMTP_PORT;
        const smtpUser = process.env.SMTP_USER;
        const smtpPass = process.env.SMTP_PASS;

        const isSmtpConfigured = smtpHost && smtpPort && smtpUser && smtpPass;

        const isOAuth2Configured =
            process.env.MAIL_USER &&
            process.env.MAIL_CLIENT_ID &&
            process.env.MAIL_CLIENT_SECRET &&
            process.env.MAIL_ACCESS_TOKEN &&
            process.env.MAIL_REFRESH_TOKEN;

        let transporter;

        if (isOAuth2Configured) {
            transporter = nodemailer.createTransport({
                service: "gmail",
                auth: {
                    type: "OAuth2",
                    user: process.env.MAIL_USER,
                    clientId: process.env.MAIL_CLIENT_ID,
                    clientSecret: process.env.MAIL_CLIENT_SECRET,
                    refreshToken: process.env.MAIL_REFRESH_TOKEN,
                    accessToken: process.env.MAIL_ACCESS_TOKEN,
                },
            });
        } else if (isSmtpConfigured) {
            transporter = nodemailer.createTransport({
                host: smtpHost,
                port: Number(smtpPort),
                secure: Number(smtpPort) === 465,
                auth: {
                    user: smtpUser,
                    pass: smtpPass,
                },
            });
        } else {
            console.log("No SMTP credentials found. Creating Ethereal test account...");

            const testAccount = await nodemailer.createTestAccount();

            transporter = nodemailer.createTransport({
                host: "smtp.ethereal.email",
                port: 587,
                secure: false,
                auth: {
                    user: testAccount.user,
                    pass: testAccount.pass,
                },
            });

            console.log(`Ethereal account created: ${testAccount.user}`);
        }

        // FROM EMAIL
        const fromEmail =
            process.env.SMTP_FROM ||
            process.env.MAIL_USER ||
            smtpUser ||
            "marketing@example.com";

        // SEND EMAIL
        const info = await transporter.sendMail({
            from: `"Marketing Team" <${fromEmail}>`,
            bcc: emails.join(", "),
            subject: subject,
            html: body,
        });

        const configured = isSmtpConfigured || isOAuth2Configured;

        if (!configured) {
            console.log("Preview URL:", nodemailer.getTestMessageUrl(info));
        }

        return NextResponse.json({
            success: true,
            message: "Emails sent successfully.",
            count: emails.length,
            previewUrl: configured ? null : nodemailer.getTestMessageUrl(info),
        });

    } catch (error: any) {
        console.error("Error sending emails:", error);

        return NextResponse.json(
            {
                error: "Failed to send emails",
                details: error.message,
            },
            { status: 500 }
        );
    }
}