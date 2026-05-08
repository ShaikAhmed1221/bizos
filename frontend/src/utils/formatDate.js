/**
 * Format a date string or Date object to Indian locale format
 * @param {string|Date} date
 * @returns {string}  e.g. "12 Jan 2025"
 */
export const formatDate = (date) => {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

/**
 * Format a date with time
 * @param {string|Date} date
 * @returns {string}  e.g. "12 Jan 2025, 10:30 AM"
 */
export const formatDateTime = (date) => {
  if (!date) return "—";
  return new Date(date).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

/**
 * Returns "Today", "Yesterday", or formatted date
 * @param {string|Date} date
 * @returns {string}
 */
export const formatRelativeDate = (date) => {
  if (!date) return "—";
  const d = new Date(date);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return formatDate(d);
};

/**
 * Get month name from month number (1-12)
 * @param {number} month
 * @returns {string}
 */
export const getMonthName = (month) => {
  return new Date(2000, month - 1, 1).toLocaleString("en-IN", {
    month: "long",
  });
};

/**
 * Get YYYY-MM-DD string from a Date for use in input[type=date]
 * @param {Date} date
 * @returns {string}
 */
export const toInputDate = (date = new Date()) => {
  return new Date(date).toISOString().split("T")[0];
};
