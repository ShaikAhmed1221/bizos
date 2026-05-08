const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendEmail = async ({ to, subject, html }) => {
  const mailOptions = {
    from: `BizOS <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html,
  };
  return await transporter.sendMail(mailOptions);
};

const sendInvoiceEmail = async ({
  to,
  clientName,
  invoiceNumber,
  pdfBuffer,
}) => {
  const mailOptions = {
    from: `BizOS <${process.env.EMAIL_USER}>`,
    to,
    subject: `Invoice ${invoiceNumber}`,
    html: `<p>Dear ${clientName},</p><p>Please find your invoice <b>${invoiceNumber}</b> attached.</p><p>Thank you for your business!</p>`,
    attachments: [
      {
        filename: `${invoiceNumber}.pdf`,
        content: pdfBuffer,
        contentType: "application/pdf",
      },
    ],
  };
  return await transporter.sendMail(mailOptions);
};

module.exports = { sendEmail, sendInvoiceEmail };
