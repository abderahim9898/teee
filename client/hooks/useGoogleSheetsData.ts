import { useState, useEffect } from "react";

export interface SheetRow {
  [key: string]: string | number | null | undefined;
}

export interface UseGoogleSheetsDataResult {
  data: SheetRow[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useGoogleSheetsData(apiUrl: string): UseGoogleSheetsDataResult {
  const [data, setData] = useState<SheetRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDataWithRetry = async (
    retries: number = 3,
    delay: number = 1000,
  ): Promise<void> => {
    for (let attempt = 0; attempt < retries; attempt++) {
      let timeoutId: NodeJS.Timeout | null = null;
      try {
        console.log(
          `Attempt ${attempt + 1}/${retries} - Fetching from ${apiUrl}`,
        );

        const controller = new AbortController();
        timeoutId = setTimeout(() => {
          console.warn(`Timeout on attempt ${attempt + 1}`);
          controller.abort();
        }, 60000); // 60 second timeout

        const response = await fetch(apiUrl, {
          signal: controller.signal,
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          mode: "cors",
          credentials: "same-origin",
        });

        if (timeoutId) clearTimeout(timeoutId);

        if (!response.ok) {
          const contentType = response.headers.get("content-type");
          let errorData: any = {};
          if (contentType?.includes("application/json")) {
            errorData = await response.json().catch(() => ({}));
          }
          throw new Error(
            errorData.error ||
              `API Error: ${response.status} ${response.statusText}`,
          );
        }

        const result = await response.json();

        // Ensure result is an array
        const rows = Array.isArray(result) ? result : result.data || [];
        setData(rows);
        setError(null);
        console.log(
          `Successfully loaded ${rows.length} rows from Google Sheets on attempt ${attempt + 1}`,
        );
        return; // Success, exit retry loop
      } catch (err) {
        if (timeoutId) clearTimeout(timeoutId);

        let errorMessage = "Failed to fetch data";
        let isNetworkError = false;

        if (err instanceof Error) {
          if (err.name === "AbortError") {
            errorMessage =
              "Request timeout - the Google Sheets service is taking too long to respond.";
          } else if (
            err.message.includes("Failed to fetch") ||
            err.message.includes("CORS")
          ) {
            errorMessage = `Network/CORS error: ${err.message}`;
            isNetworkError = true;
          } else {
            errorMessage = err.message;
          }
        }

        const isLastAttempt = attempt === retries - 1;
        console.error(
          `Attempt ${attempt + 1}/${retries} - ${errorMessage}`,
          err,
        );

        if (isLastAttempt) {
          // All retries exhausted
          const finalError =
            isNetworkError && apiUrl === "/api/sheets"
              ? `${errorMessage}. Make sure the backend server is running and the GOOGLE_SHEETS_URL environment variable is configured correctly.`
              : errorMessage;
          setError(finalError);
          setData([]);
        } else {
          // Wait before retrying with exponential backoff
          const waitTime = delay * Math.pow(2, attempt);
          console.log(`Retrying in ${waitTime}ms...`);
          await new Promise((resolve) => setTimeout(resolve, waitTime));
        }
      }
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchDataWithRetry().finally(() => setLoading(false));
  }, [apiUrl]);

  const refetch = async () => {
    setLoading(true);
    await fetchDataWithRetry().finally(() => setLoading(false));
  };

  return { data, loading, error, refetch };
}
