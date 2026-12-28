// Helpers for the public resolved size-chart response:
//
// GET /api/products/size-charts/resolved/<slug>/
//   -> { chart: { id, name, slug, description, is_active,
//                 columns: [{ id, label, unit, display_order, is_active }],
//                 rows:    [{ id, size_label, age_range, display_order, is_active }],
//                 cells:   [{ id, column, row, value, is_active }] },
//        source: "product" | "category" | null }
//   -> { chart: null, source: null } when no chart applies.
//
// Cells carry row/column database IDs and may arrive in any order;
// the matrix is always rebuilt from those references.

const byDisplayOrder = (a, b) =>
  (a.display_order ?? 0) - (b.display_order ?? 0) || a.id - b.id;

// Returns null when the response has no chart, otherwise a render-ready
// matrix: columns/rows sorted by display_order, and `grid[rowId][colId]`
// holding the cell value (null when the cell is missing or null).
export function buildChartMatrix(response) {
  const chart = response?.chart;
  if (!chart) return null;

  const columns = [...(chart.columns || [])]
    .filter((column) => column.is_active !== false)
    .sort(byDisplayOrder);
  const rows = [...(chart.rows || [])]
    .filter((row) => row.is_active !== false)
    .sort(byDisplayOrder);

  const cellByPair = new Map();
  for (const cell of chart.cells || []) {
    if (cell.is_active === false) continue;
    cellByPair.set(`${cell.row}:${cell.column}`, cell.value ?? null);
  }

  const grid = {};
  for (const row of rows) {
    grid[row.id] = {};
    for (const column of columns) {
      const key = `${row.id}:${column.id}`;
      grid[row.id][column.id] = cellByPair.has(key) ? cellByPair.get(key) : null;
    }
  }

  return {
    name: chart.name || "",
    description: chart.description || "",
    columns,
    rows,
    grid,
  };
}

export function formatCellValue(value) {
  if (value === null || value === undefined || value === "") return "—";
  return String(value);
}
