import { useEffect, useState } from "react";
import { getReport } from "../../../api/reportApi.js";

export default function useReport({ startDate, endDate, reloadCount, canView, hasInvalidDateRange }) {
  const [result, setResult] = useState({
    key: "",
    data: null,
    error: "",
    loading: true,
  });

  const requestKey = JSON.stringify([startDate, endDate, reloadCount]);

  useEffect(() => {
    if (!canView || hasInvalidDateRange) {
      return;
    }

    const controller = new AbortController();

    setResult({
      key: requestKey,
      data: null,
      error: "",
      loading: true,
    });

    async function loadReport() {
      try {
        const data = await getReport(
          { startDate, endDate },
          { signal: controller.signal },
        );

        if (
          !data?.repairSummary ||
          !data?.financialSummary ||
          !data?.statusCounts ||
          !Array.isArray(data.repairVolume) ||
          !Array.isArray(data.paymentTrend) ||
          !Array.isArray(data.financialRecords) ||
          !Array.isArray(data.technicianActivity) ||
          !Array.isArray(data.repairRecords)
        ) {
          throw new Error("The server returned invalid report data.");
        }

        if (!controller.signal.aborted) {
          setResult({
            key: requestKey,
            data,
            error: "",
            loading: false,
          });
        }
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setResult({
            key: requestKey,
            data: null,
            error: requestError?.message || "The report could not be loaded.",
            loading: false,
          });
        }
      }
    }

    const timer = window.setTimeout(() => {
      void loadReport();
    }, 300);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [canView, hasInvalidDateRange, startDate, endDate, requestKey]);

  const matchesPeriod = result.key === requestKey;

  const loading = !hasInvalidDateRange && (!matchesPeriod || result.loading);

  const error = !hasInvalidDateRange && matchesPeriod ? result.error : "";

  const report =
    !hasInvalidDateRange && matchesPeriod && !result.loading
      ? result.data
      : null;

  return { report, loading, error };
}
