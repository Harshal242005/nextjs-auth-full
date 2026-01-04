import nodemailer from "nodemailer";
import User from "@/models/userModel";
import bcryptjs from "bcryptjs";

export const sendEmail = async ({ email, emailType, userId }: any) => {
  try {
    // Validate email
    if (!email || typeof email !== "string" || !email.includes("@")) {
      throw new Error("Invalid email address provided");
    }

    // Validate Mailtrap credentials
    if (!process.env.MAILTRAP_USER || !process.env.MAILTRAP_PASS) {
      throw new Error(
        "Mailtrap credentials are missing. Please set MAILTRAP_USER and MAILTRAP_PASS in your .env file"
      );
    }

    const hashedToken = await bcryptjs.hash(userId.toString(), 10);

    if (emailType === "VERIFY") {
      await User.findByIdAndUpdate(
        userId,
        {
          verifyToken: hashedToken,
          verifyTokenExpiry: Date.now() + 3600000,
        },
        {
          new: true,
          runValidators: true,
        }
      );
    } else if (emailType === "RESET") {
      await User.findByIdAndUpdate(
        userId,
        {
          verifyToken: hashedToken,
          verifyTokenExpiry: Date.now() + 3600000,
        },
        {
          new: true,
          runValidators: true,
        }
      );
    }

    // Trim whitespace from credentials (common issue with .env files)
    const mailtrapUser = process.env.MAILTRAP_USER?.trim();
    const mailtrapPass = process.env.MAILTRAP_PASS?.trim();

    // Debug: Show first 3 chars of username (for debugging without exposing full credentials)
    console.log(
      "Mailtrap username starts with:",
      mailtrapUser?.substring(0, 3) + "..."
    );
    console.log("Mailtrap password length:", mailtrapPass?.length || 0);

    const transporter = nodemailer.createTransport({
      host: "sandbox.smtp.mailtrap.io",
      port: 2525,
      secure: false, // Use true for port 465, false for port 587
      auth: {
        user: mailtrapUser,
        pass: mailtrapPass,
      },
    });

    // Trim and validate email
    const recipientEmail = email.trim();
    if (!recipientEmail || !recipientEmail.includes("@")) {
      throw new Error("Invalid recipient email address");
    }

    const mailOptions = {
      from: "harshal@gmail.com",
      to: recipientEmail,
      subject:
        emailType === "VERIFY" ? "Verify your email" : "Reset your password",
      html: `<p>Click<a href="${
        process.env.DOMAIN
      }/verifyemail?token=${hashedToken}">here</a> to ${
        emailType === "VERIFY" ? "verify your email" : "reset your password"
      }
         or copy and paste the link below in your browser . <br> ${
           process.env.DOMAIN
         }/verifyemail?token=${hashedToken}
         </p>`,
    };

    console.log("Sending email to:", recipientEmail);
    console.log(
      "Mailtrap user configured:",
      process.env.MAILTRAP_USER ? "Yes" : "No"
    );

    const mailresponse = await transporter.sendMail(mailOptions);
    console.log("Email sent successfully:", mailresponse.messageId);

    return mailresponse;
  } catch (error: any) {
    console.error("Error sending email:", error.message);

    // Provide more helpful error messages
    if (
      error.message.includes("Invalid credentials") ||
      error.message.includes("535")
    ) {
      throw new Error(
        "Invalid Mailtrap credentials. Please check your MAILTRAP_USER and MAILTRAP_PASS in .env file. " +
          "You can find these credentials in Mailtrap under: Inbox → SMTP Settings → Integrations → Nodemailer"
      );
    }

    throw new Error(error.message);
  }
};
