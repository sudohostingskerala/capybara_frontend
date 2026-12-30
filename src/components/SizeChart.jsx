import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./SizeChart.module.css";
import Spinner from "./Spinner";
import { getResolvedSizeChart } from "../services/productService";

// Image-based size chart modal. The previous matrix rendering
// (utils/sizeChart.js buildChartMatrix) is dormant legacy code and is
// no longer imported by this active UI.

const SizeChart = ({ slug }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [status, setStatus] = useState("idle"); // idle | loading | success | error
    const [chart, setChart] = useState(null);
    const [retryCount, setRetryCount] = useState(0);

    // Cache per slug so reopening the modal does not refetch, and a
    // monotonically increasing request token plus AbortController make
    // sure a slow response for a previous product can never overwrite
    // the chart for the product now being displayed.
    const cacheRef = useRef({ slug: null, chart: null });
    const requestRef = useRef(0);
    const controllerRef = useRef(null);

    // Abort any in-flight request and clear the previous chart when
    // switching products. (Aborting from the fetch effect cleanup
    // would cancel the request as soon as status flips to "loading".)
    useEffect(() => {
        requestRef.current += 1;
        controllerRef.current?.abort();
        cacheRef.current = { slug: null, chart: null };
        setChart(null);
        setStatus("idle");
    }, [slug]);

    useEffect(() => {
        return () => controllerRef.current?.abort();
    }, []);

    const loadChart = useCallback(async (signal) => {
        if (!slug) return;
        if (cacheRef.current.slug === slug) {
            setChart(cacheRef.current.chart);
            setStatus("success");
            return;
        }

        const requestId = ++requestRef.current;
        setStatus("loading");
        setChart(null);

        try {
            const data = await getResolvedSizeChart(slug, signal);
            if (requestRef.current !== requestId) return;
            const resolvedChart = data?.chart || null;
            cacheRef.current = { slug, chart: resolvedChart };
            setChart(resolvedChart);
            setStatus("success");
        } catch (error) {
            if (error?.code === "ERR_CANCELED" || error?.name === "CanceledError") {
                return;
            }
            if (requestRef.current !== requestId) return;
            setStatus("error");
        }
    }, [slug]);

    useEffect(() => {
        if (!isOpen || status !== "idle") return;
        const controller = new AbortController();
        controllerRef.current = controller;
        loadChart(controller.signal);
    }, [isOpen, slug, retryCount, status, loadChart]);

    const handleRetry = () => {
        cacheRef.current = { slug: null, chart: null };
        setStatus("idle");
        setRetryCount((count) => count + 1);
    };

    return (
        <>
            <button
                className={styles.button}
                onClick={() => setIsOpen(true)}
            >
                Size Chart
            </button>

            {isOpen && (
                <div
                    className={styles.overlay}
                    onClick={(e) => {
                        if (e.target === e.currentTarget) {
                            setIsOpen(false);
                        }
                    }}
                >
                    <div className={styles.modal} role="dialog" aria-modal="true" aria-label="Size chart">

                        <button
                            className={styles.close}
                            aria-label="Close size chart"
                            onClick={() => setIsOpen(false)}
                        >
                            ×
                        </button>

                        {status === "loading" && (
                            <div className={styles.stateBox} role="status">
                                <Spinner text="Loading size chart..." />
                            </div>
                        )}

                        {status === "error" && (
                            <div className={styles.stateBox} role="alert">
                                <p>Unable to load the size chart. Please try again.</p>
                                <button
                                    type="button"
                                    className={styles.retryButton}
                                    onClick={handleRetry}
                                >
                                    Retry
                                </button>
                            </div>
                        )}

                        {status === "success" && !chart && (
                            <p className={styles.stateBox}>
                                No size chart available for this product.
                            </p>
                        )}

                        {status === "success" && chart && (
                            <div className={styles.content}>
                                {chart.name && (
                                    <h2 className={styles.title}>{chart.name}</h2>
                                )}
                                {chart.image ? (
                                    <img
                                        className={styles.chartImage}
                                        src={chart.image}
                                        alt={chart.name || "Size chart"}
                                    />
                                ) : (
                                    <p className={styles.stateBox}>
                                        Size chart image not available for this chart.
                                    </p>
                                )}
                            </div>
                        )}

                    </div>
                </div>
            )}
        </>
    );
};

export default SizeChart;
