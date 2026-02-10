import { RequestHandler } from "express";
import multer from "multer";
import * as XLSX from "xlsx";

// Configure multer for file uploads
const upload = multer({ storage: multer.memoryStorage() });

const GOOGLE_SHEETS_URL =
  "https://script.google.com/macros/s/AKfycbxl1ORysepG_g02yuP5KrZ8a4zRpibm1wRAuwwUrXLJt-yCOTFmFo7tRqml12OHtERr/exec";

export const handleExcelUpload: RequestHandler = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        error: "No file provided",
      });
    }

    console.log(
      `[${new Date().toISOString()}] Received file: ${req.file.originalname}`,
    );

    // Parse the Excel file
    const workbook = XLSX.read(req.file.buffer, { type: "buffer" });
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];

    // Get all data including headers
    const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as (
      | string
      | number
    )[][];

    if (!data || data.length === 0) {
      return res.status(400).json({
        error: "No data found in the Excel file",
      });
    }

    console.log(
      `[${new Date().toISOString()}] Parsed ${data.length} rows from Excel file`,
    );

    // Send data to Google Apps Script to add to Google Sheets
    console.log(
      `[${new Date().toISOString()}] Sending data to Google Apps Script...`,
    );

    const scriptResponse = await fetch(GOOGLE_SHEETS_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        action: "appendRows",
        rows: data,
      }),
      signal: AbortSignal.timeout(60000), // 60 second timeout
    });

    if (!scriptResponse.ok) {
      const errorText = await scriptResponse.text();
      console.error(
        `[${new Date().toISOString()}] Google Apps Script returned status ${scriptResponse.status}: ${errorText}`,
      );
      throw new Error(
        `Google Apps Script error: ${scriptResponse.status} ${scriptResponse.statusText}`,
      );
    }

    const result = await scriptResponse.json();
    console.log(
      `[${new Date().toISOString()}] Google Apps Script response:`,
      result,
    );

    res.json({
      success: true,
      rowsAdded: data.length - 1, // Subtract header row
      message: `Successfully added ${data.length - 1} rows to Google Sheets`,
      details: result,
    });
  } catch (error) {
    console.error(
      `[${new Date().toISOString()}] Error uploading Excel file:`,
      error,
    );

    res.status(500).json({
      error: error instanceof Error ? error.message : "Error uploading file",
    });
  }
};

export { upload };
