import { RequestHandler } from "express";

const GOOGLE_SHEETS_URL =
  "https://script.google.com/macros/s/AKfycbxl1ORysepG_g02yuP5KrZ8a4zRpibm1wRAuwwUrXLJt-yCOTFmFo7tRqml12OHtERr/exec";

export const handleSheetsData: RequestHandler = async (req, res) => {
  const googleSheetsUrl = GOOGLE_SHEETS_URL;

  let timeoutId: NodeJS.Timeout | null = null;

  try {
    console.log(
      `[${new Date().toISOString()}] Fetching data from Google Sheets...`,
    );
    console.log(`URL: ${googleSheetsUrl.substring(0, 80)}...`);

    const controller = new AbortController();
    timeoutId = setTimeout(() => {
      console.warn("Request timeout - aborting fetch");
      controller.abort();
    }, 55000); // 55 second timeout

    const fetchStart = Date.now();
    const response = await fetch(googleSheetsUrl, {
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      method: "GET",
    });

    const fetchDuration = Date.now() - fetchStart;
    console.log(`Fetch completed in ${fetchDuration}ms`);

    if (timeoutId) clearTimeout(timeoutId);

    if (!response.ok) {
      const contentType = response.headers.get("content-type");
      let errorBody: any = {};
      if (contentType?.includes("application/json")) {
        errorBody = await response.json().catch(() => ({}));
      }
      throw new Error(
        `Google Apps Script returned ${response.status}: ${response.statusText}. ${errorBody.error || ""}`,
      );
    }

    const data = await response.json();
    const rowCount = Array.isArray(data) ? data.length : "unknown";

    console.log(
      `[${new Date().toISOString()}] Successfully fetched ${rowCount} rows from Google Sheets`,
    );
    res.json(data);
  } catch (error) {
    if (timeoutId) clearTimeout(timeoutId);

    let errorMessage = "Failed to fetch data from Google Sheets";
    let statusCode = 500;

    if (error instanceof Error) {
      if (error.name === "AbortError") {
        errorMessage =
          "Request timeout - Google Sheets service took too long to respond";
        statusCode = 504;
      } else if (
        error.message.includes("Failed to fetch") ||
        error.message.includes("network")
      ) {
        errorMessage =
          "Network error - Cannot reach Google Apps Script. Please check the GOOGLE_SHEETS_URL environment variable and ensure the Google Apps Script is deployed.";
        statusCode = 502;
      } else {
        errorMessage = error.message;
      }
    }

    console.error(
      `[${new Date().toISOString()}] Error fetching Google Sheets data:`,
      errorMessage,
      error,
    );

    res.status(statusCode).json({
      error: errorMessage,
      details: `Timestamp: ${new Date().toISOString()}`,
    });
  }
};
