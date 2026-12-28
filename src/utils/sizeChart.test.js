import test from "node:test";
import assert from "node:assert/strict";
import { buildChartMatrix, formatCellValue } from "./sizeChart.js";

const chartResponse = {
  chart: {
    id: 1,
    name: "Kids Dresses",
    slug: "kids-dresses",
    description: "Standard kids dress measurements",
    is_active: true,
    columns: [
      { id: 20, label: "Chest", unit: "cm", display_order: 2, is_active: true },
      { id: 10, label: "Waist", unit: "cm", display_order: 1, is_active: true },
    ],
    rows: [
      { id: 200, size_label: "14", age_range: "2-3Y", display_order: 2, is_active: true },
      { id: 100, size_label: "12", age_range: "1-2Y", display_order: 1, is_active: true },
    ],
    // Deliberately unordered: mapping must use row/column IDs.
    cells: [
      { id: 4, row: 200, column: 20, value: "22.00", is_active: true },
      { id: 1, row: 100, column: 10, value: "18.00", is_active: true },
      { id: 3, row: 200, column: 10, value: null, is_active: true },
      { id: 2, row: 100, column: 20, value: "20.00", is_active: true },
    ],
  },
  source: "category",
};

test("buildChartMatrix orders rows/columns and maps cells by ID", () => {
  const matrix = buildChartMatrix(chartResponse);

  assert.equal(matrix.name, "Kids Dresses");
  assert.equal(matrix.description, "Standard kids dress measurements");
  assert.deepEqual(
    matrix.columns.map((c) => c.label),
    ["Waist", "Chest"]
  );
  assert.deepEqual(
    matrix.rows.map((r) => r.size_label),
    ["12", "14"]
  );
  // Units and age ranges travel with their column/row.
  assert.equal(matrix.columns[0].unit, "cm");
  assert.equal(matrix.rows[0].age_range, "1-2Y");

  assert.equal(matrix.grid[100][10], "18.00");
  assert.equal(matrix.grid[100][20], "20.00");
  assert.equal(matrix.grid[200][10], null);
  assert.equal(matrix.grid[200][20], "22.00");
});

test("buildChartMatrix renders missing/null cells as null", () => {
  const response = {
    chart: {
      ...chartResponse.chart,
      cells: chartResponse.chart.cells.filter((c) => c.id !== 2),
    },
    source: "product",
  };
  const matrix = buildChartMatrix(response);
  assert.equal(matrix.grid[100][20], null);
  assert.equal(formatCellValue(matrix.grid[100][20]), "—");
  assert.equal(formatCellValue("20.00"), "20.00");
  assert.equal(formatCellValue(null), "—");
  assert.equal(formatCellValue(undefined), "—");
});

test("buildChartMatrix returns null for the no-chart response", () => {
  assert.equal(buildChartMatrix({ chart: null, source: null }), null);
  assert.equal(buildChartMatrix({}), null);
  assert.equal(buildChartMatrix(null), null);
});

test("buildChartMatrix excludes inactive rows and columns", () => {
  const response = {
    chart: {
      ...chartResponse.chart,
      columns: [
        ...chartResponse.chart.columns,
        { id: 30, label: "Hidden", unit: "cm", display_order: 3, is_active: false },
      ],
    },
    source: "product",
  };
  const matrix = buildChartMatrix(response);
  assert.equal(matrix.columns.some((c) => c.id === 30), false);
});
