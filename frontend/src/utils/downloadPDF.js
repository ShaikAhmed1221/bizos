/**
 * Trigger a browser download from a Blob response (e.g. from axios responseType: 'blob')
 * @param {Blob} blobData - The binary PDF data from the API
 * @param {string} filename - File name including extension e.g. "INV-2025-0001.pdf"
 */
export const downloadBlob = (blobData, filename) => {
  const url = window.URL.createObjectURL(
    new Blob([blobData], { type: "application/pdf" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

/**
 * Open a PDF blob in a new browser tab for preview
 * @param {Blob} blobData
 */
export const previewBlob = (blobData) => {
  const url = window.URL.createObjectURL(
    new Blob([blobData], { type: "application/pdf" }),
  );
  window.open(url, "_blank");
};
