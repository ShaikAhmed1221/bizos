const Invoice = require("../models/Invoice");
const Owner = require("../models/Owner");
const { generateInvoicePDF } = require("../utils/pdfGenerator");
const { sendInvoiceEmail } = require("../utils/emailService");

const getAllInvoices = async (req, res, next) => {
  try {
    const { status, type, search } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (type) filter.type = type;
    if (search)
      filter.$or = [
        { invoiceNumber: new RegExp(search, "i") },
        { clientName: new RegExp(search, "i") },
      ];
    const invoices = await Invoice.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: invoices.length, invoices });
  } catch (error) {
    next(error);
  }
};

const getInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice)
      return res
        .status(404)
        .json({ success: false, message: "Invoice not found." });
    res.json({ success: true, invoice });
  } catch (error) {
    next(error);
  }
};

const createInvoice = async (req, res, next) => {
  try {
    const { subtotal, taxRate, discount, items } = req.body;
    const taxAmount = (subtotal * taxRate) / 100;
    const total = subtotal + taxAmount - (discount || 0);
    const invoice = await Invoice.create({ ...req.body, taxAmount, total });
    res.status(201).json({ success: true, invoice });
  } catch (error) {
    next(error);
  }
};

const updateInvoice = async (req, res, next) => {
  try {
    if (req.body.subtotal !== undefined) {
      const { subtotal, taxRate, discount } = req.body;
      req.body.taxAmount = (subtotal * taxRate) / 100;
      req.body.total = subtotal + req.body.taxAmount - (discount || 0);
    }
    const invoice = await Invoice.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!invoice)
      return res
        .status(404)
        .json({ success: false, message: "Invoice not found." });
    res.json({ success: true, invoice });
  } catch (error) {
    next(error);
  }
};

const deleteInvoice = async (req, res, next) => {
  try {
    await Invoice.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Invoice deleted." });
  } catch (error) {
    next(error);
  }
};

const downloadPDF = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice)
      return res
        .status(404)
        .json({ success: false, message: "Invoice not found." });
    const owner = await Owner.findById(req.owner.id);
    const pdfBuffer = await generateInvoicePDF(invoice, owner);
    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${invoice.invoiceNumber}.pdf"`,
    });
    res.send(pdfBuffer);
  } catch (error) {
    next(error);
  }
};

const sendInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice || !invoice.clientEmail)
      return res.status(400).json({
        success: false,
        message: "Invoice or client email not found.",
      });
    const owner = await Owner.findById(req.owner.id);
    const pdfBuffer = await generateInvoicePDF(invoice, owner);
    await sendInvoiceEmail({
      to: invoice.clientEmail,
      clientName: invoice.clientName,
      invoiceNumber: invoice.invoiceNumber,
      pdfBuffer,
    });
    await Invoice.findByIdAndUpdate(req.params.id, { status: "sent" });
    res.json({ success: true, message: "Invoice sent successfully." });
  } catch (error) {
    next(error);
  }
};

const markPaid = async (req, res, next) => {
  try {
    const invoice = await Invoice.findByIdAndUpdate(
      req.params.id,
      { status: "paid", paidAt: new Date(), paymentMode: req.body.paymentMode },
      { new: true },
    );
    res.json({ success: true, invoice });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllInvoices,
  getInvoice,
  createInvoice,
  updateInvoice,
  deleteInvoice,
  downloadPDF,
  sendInvoice,
  markPaid,
};
