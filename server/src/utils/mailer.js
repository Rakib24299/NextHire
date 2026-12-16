import nodemailer from 'nodemailer';

const isSmtpConfigured = () =>
  Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

export const sendOtpEmail = async (email, otp) => {
  console.log(`[OTP] Signup verification code for ${email}: ${otp}`);

  if (!isSmtpConfigured()) {
    return { sent: false, devMode: true };
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT || 587) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });

  await transporter.sendMail({
    from: process.env.EMAIL_FROM || process.env.SMTP_USER,
    to: email,
    subject: 'Your NextHire verification code',
    text: `Your NextHire verification code is ${otp}. It expires in 10 minutes. If you did not request this, please ignore this email.`,
    html: `<p>Your NextHire verification code is <strong>${otp}</strong>.</p><p>It expires in 10 minutes. If you did not request this, please ignore this email.</p>`
  });

  return { sent: true, devMode: false };
};
