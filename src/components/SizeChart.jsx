import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./SizeChart.module.css";
import Spinner from "./Spinner";
import { getResolvedSizeChart } from "../services/productService";
import { buildChartMatrix, formatCellValue } from "../utils/sizeChart";

const SizeChart = ({ slug }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [status, setStatus] = useState("idle"); // idle | loading | success | error
    const [matrix, setMatrix] = useState(null);
    const [hasChart, setHasChart] = useState(false);
    const [retryCount, setRetryCount] = useState(0);

    // Cache per slug so reopening the modal does not refetch, and a
    // monotonically increasing request token plus AbortController make
    // sure a slow response for a previous product can never overwrite
    // the chart for the product now being displayed.
    const cacheRef = useRef({ slug: null, matrix: null, hasChart: false });
    const requestRef = useRef(0);

    // Switching products clears any previous chart immediately.
    useEffect(() => {
        requestRef.current += 1;
        cacheRef.current = { slug: null, matrix: null, hasChart: false };
        setMatrix(null);
        setHasChart(false);
        setStatus("idle");
    }, [slug]);

    const loadChart = useCallback(async (signal) => {
        if (!slug) return;
        if (cacheRef.current.slug === slug) {
            setMatrix(cacheRef.current.matrix);
            setHasChart(cacheRef.current.hasChart);
            setStatus("success");
            return;
        }

        const requestId = ++requestRef.current;
        setStatus("loading");
        setMatrix(null);
        setHasChart(false);

        try {
            const data = await getResolvedSizeChart(slug, signal);
            if (requestRef.current !== requestId) return;
            const resolved = buildChartMatrix(data);
            cacheRef.current = {
                slug,
                matrix: resolved,
                hasChart: Boolean(resolved),
            };
            setMatrix(resolved);
            setHasChart(Boolean(resolved));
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
        loadChart(controller.signal);
        return () => controller.abort();
    }, [isOpen, slug, retryCount, status, loadChart]);

    const handleRetry = () => {
        cacheRef.current = { slug: null, matrix: null, hasChart: false };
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

                        {status === "success" && !hasChart && (
                            <p className={styles.stateBox}>
                                No size chart available for this product.
                            </p>
                        )}

                        {status === "success" && hasChart && matrix && (
                            <div className={styles.content}>
                                <h2 className={styles.title}>{matrix.name}</h2>
                                {matrix.description && (
                                    <p className={styles.description}>{matrix.description}</p>
                                )}
                                <div className={styles.tableWrap}>
                                    <table className={styles.table}>
                                        <thead>
                                            <tr>
                                                <th scope="col">Size</th>
                                                {matrix.columns.map((column) => (
                                                    <th key={column.id} scope="col">
                                                        {column.label}
                                                        {column.unit && (
                                                            <span className={styles.unit}>
                                                                {" "}({column.unit})
                                                            </span>
                                                        )}
                                                    </th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {matrix.rows.map((row) => (
                                                <tr key={row.id}>
                                                    <th scope="row">
                                                        {row.size_label}
                                                        {row.age_range && (
                                                            <span className={styles.unit}>
                                                                {" "}({row.age_range})
                                                            </span>
                                                        )}
                                                    </th>
                                                    {matrix.columns.map((column) => (
                                                        <td key={column.id}>
                                                            {formatCellValue(matrix.grid[row.id]?.[column.id])}
                                                        </td>
                                                    ))}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                    </div>
                </div>
            )}
        </>
    );
};

export default SizeChart;
