const Employee = require("../models/Employee");
const Attendance = require("../models/Attendance");
const Product = require("../models/Product");
const Bill = require("../models/Bill");
const Invoice = require("../models/Invoice");
const StockMovement = require("../models/StockMovement");
const Owner = require("../models/Owner");

// Gather live business data from MongoDB to pass as context to AI
const getBusinessContext = async (ownerId) => {
  const owner = await Owner.findById(ownerId);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  const [
    totalEmployees,
    activeEmployees,
    todayPresent,
    todayAbsent,
    totalProducts,
    lowStockProducts,
    monthlyRevenue,
    outstandingBalance,
    unpaidInvoices,
    recentBills,
    recentMovements,
    topEmployees,
  ] = await Promise.all([
    Employee.countDocuments(),
    Employee.countDocuments({ status: "active" }),
    Attendance.countDocuments({
      date: { $gte: today, $lt: tomorrow },
      status: { $in: ["present", "late"] },
    }),
    Attendance.countDocuments({
      date: { $gte: today, $lt: tomorrow },
      status: "absent",
    }),
    Product.countDocuments(),
    Product.find({ $expr: { $lte: ["$quantity", "$reorderLevel"] } }).select(
      "name quantity reorderLevel unit",
    ),
    Bill.aggregate([
      { $match: { createdAt: { $gte: startOfMonth }, status: "paid" } },
      { $group: { _id: null, total: { $sum: "$total" } } },
    ]),
    Bill.aggregate([
      { $match: { status: { $in: ["unpaid", "partial"] } } },
      { $group: { _id: null, total: { $sum: "$balance" } } },
    ]),
    Invoice.countDocuments({ status: { $in: ["unpaid", "overdue"] } }),
    Bill.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select("billNumber customerName total status createdAt"),
    StockMovement.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("product", "name"),
    Employee.find({ status: "active" })
      .select("name department designation salary")
      .limit(10),
  ]);

  return {
    businessName: owner?.businessName || "Your Business",
    ownerName: owner?.name || "Owner",
    date: today.toLocaleDateString("en-IN", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }),
    employees: {
      total: totalEmployees,
      active: activeEmployees,
      todayPresent,
      todayAbsent,
    },
    stock: {
      totalProducts,
      lowStockCount: lowStockProducts.length,
      lowStockItems: lowStockProducts.map(
        (p) =>
          `${p.name} (${p.quantity} ${p.unit} left, reorder at ${p.reorderLevel})`,
      ),
    },
    billing: {
      monthlyRevenue: monthlyRevenue[0]?.total || 0,
      outstandingBalance: outstandingBalance[0]?.total || 0,
      unpaidInvoices,
      recentBills: recentBills.map(
        (b) =>
          `${b.billNumber} - ${b.customerName} - ₹${b.total} (${b.status})`,
      ),
    },
    recentStockMovements: recentMovements.map(
      (m) =>
        `${m.type === "in" ? "Stock In" : "Stock Out"}: ${m.product?.name} x${m.quantity}`,
    ),
    sampleEmployees: topEmployees.map(
      (e) =>
        `${e.name} (${e.department || "No dept"}, ${e.designation || "No title"}, ₹${e.salary}/month)`,
    ),
  };
};

// POST /api/ai/chat
const chat = async (req, res, next) => {
  try {
    const { message, history = [] } = req.body;

    if (!message || message.trim() === "") {
      return res
        .status(400)
        .json({ success: false, message: "Message is required." });
    }

    // Fetch live business context
    const context = await getBusinessContext(req.owner.id);

    // Build system prompt with live data
    const systemPrompt = `You are BizBot, an intelligent business assistant for ${context.businessName}, owned by ${context.ownerName}.

Today is ${context.date}.

Here is the current live business data:

EMPLOYEES:
- Total employees: ${context.employees.total}
- Active employees: ${context.employees.active}
- Present today: ${context.employees.todayPresent}
- Absent today: ${context.employees.todayAbsent}
- Sample employees: ${context.sampleEmployees.join(", ") || "None"}

STOCK & INVENTORY:
- Total products: ${context.stock.totalProducts}
- Low stock items (${context.stock.lowStockCount}): ${context.stock.lowStockItems.join(", ") || "None"}
- Recent stock movements: ${context.recentStockMovements.join(", ") || "None"}

BILLING & FINANCE:
- Revenue this month (paid bills): ₹${context.billing.monthlyRevenue.toLocaleString("en-IN")}
- Outstanding balance: ₹${context.billing.outstandingBalance.toLocaleString("en-IN")}
- Unpaid invoices: ${context.billing.unpaidInvoices}
- Recent bills: ${context.billing.recentBills.join(", ") || "None"}

INSTRUCTIONS:
- Answer in clear, concise English. Keep replies short and useful.
- Use Indian Rupee (₹) for all amounts.
- If asked about something not in the data above, say you don't have that detail and suggest where to find it.
- Be friendly and professional. You are talking to the business owner.
- Format lists with bullet points when showing multiple items.
- Never make up data. Only use the numbers provided above.`;

    // Build Gemini-compatible contents array
    // Gemini uses { role: 'user' | 'model', parts: [{ text }] } format
    const contents = [];
    history.forEach((h) => {
      contents.push({
        role: h.role === "assistant" ? "model" : "user",
        parts: [{ text: h.content }],
      });
    });
    contents.push({ role: "user", parts: [{ text: message }] });

    // Gemini API endpoint — gemini-2.0-flash is fast and free-tier friendly
    const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${process.env.GEMINI_API_KEY}`;

    const response = await fetch(GEMINI_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemPrompt }],
        },
        contents,
        generationConfig: {
          maxOutputTokens: 1024,
          temperature: 0.4,
          topP: 0.9,
          topK: 40,
        },
        safetySettings: [
          { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_NONE" },
          { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_NONE" },
          {
            category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
            threshold: "BLOCK_NONE",
          },
          {
            category: "HARM_CATEGORY_DANGEROUS_CONTENT",
            threshold: "BLOCK_NONE",
          },
        ],
      }),
    });

    if (!response.ok) {
      const err = await response.json();
      console.error("Gemini API error:", JSON.stringify(err, null, 2));
      return res.status(500).json({
        success: false,
        message:
          err?.error?.message ||
          "Gemini API error. Check your GEMINI_API_KEY in .env",
      });
    }

    const data = await response.json();

    // Extract text from Gemini response structure
    const finishReason = data?.candidates?.[0]?.finishReason;
    if (finishReason === "SAFETY") {
      return res.json({
        success: true,
        reply:
          "I cannot respond to that query. Please ask something related to your business data.",
      });
    }

    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Sorry, I could not generate a response. Please try again.";

    res.json({ success: true, reply });
  } catch (error) {
    next(error);
  }
};

module.exports = { chat };
