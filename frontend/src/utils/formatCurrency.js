/**
 * Format a number as Indian Rupee currency string
 * @param {number} amount
 * @returns {string}  e.g. "₹1,25,000"
 */
export const formatCurrency = (amount = 0) => {
  return `₹${Number(amount).toLocaleString("en-IN")}`;
};

/**
 * Format a number as a compact currency string
 * @param {number} amount
 * @returns {string}  e.g. "₹1.25L"
 */
export const formatCurrencyCompact = (amount = 0) => {
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(2)}Cr`;
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(2)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}K`;
  return `₹${amount}`;
};
