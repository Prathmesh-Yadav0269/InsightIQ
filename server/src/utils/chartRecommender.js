/**
 * Chart Recommender Utility
 * Analyzes column definitions and dataset categories to recommend relevant visualization configurations.
 */

export const recommendCharts = (columns, datasetTypeName) => {
  const recommendations = [];

  const numericCols = columns.filter(c => c.type === 'number').map(c => c.name);
  const dateCols = columns.filter(c => c.type === 'date').map(c => c.name);
  // Treat text columns as categorical
  const categoricalCols = columns.filter(c => c.type === 'text').map(c => c.name);

  const getColByKeyword = (cols, keywords) => {
    return cols.find(c => {
      const lower = c.toLowerCase();
      return keywords.some(k => lower.includes(k));
    });
  };

  // 1. Domain-Specific Recommendations
  if (datasetTypeName === 'Sales Dataset') {
    const productCol = getColByKeyword(categoricalCols, ['product', 'item']);
    const salesCol = getColByKeyword(numericCols, ['sales', 'revenue', 'profit', 'amount']);
    const regionCol = getColByKeyword(categoricalCols, ['region', 'country', 'city', 'state']);

    if (productCol && salesCol) {
      recommendations.push({
        chartType: 'bar',
        title: `Sales Revenue by Product`,
        xAxis: productCol,
        yAxis: salesCol,
        reason: `Shows Sales performance across individual products to highlight top-selling inventory.`
      });
    }

    if (regionCol && salesCol) {
      recommendations.push({
        chartType: 'pie',
        title: `Regional Sales Contribution`,
        xAxis: regionCol,
        yAxis: salesCol,
        reason: `Illustrates market share and revenue distribution across active sales regions.`
      });
    }
  } else if (datasetTypeName === 'HR Dataset') {
    const deptCol = getColByKeyword(categoricalCols, ['dept', 'department']);
    const salaryCol = getColByKeyword(numericCols, ['salary', 'wage', 'pay', 'compensation']);
    const performanceCol = getColByKeyword(numericCols, ['performance', 'rating', 'score']);

    if (deptCol && salaryCol) {
      recommendations.push({
        chartType: 'bar',
        title: `Average Compensation by Department`,
        xAxis: deptCol,
        yAxis: salaryCol,
        reason: `Compares departmental wages to analyze payroll allocation and salary benchmarks.`
      });
    }

    if (deptCol) {
      recommendations.push({
        chartType: 'pie',
        title: `Employee Headcount distribution`,
        xAxis: deptCol,
        yAxis: 'Count',
        reason: `Exposes staff allocation and division sizes across business units.`
      });
    }
  } else if (datasetTypeName === 'Inventory Dataset') {
    const itemCol = getColByKeyword(categoricalCols, ['item', 'product', 'sku']);
    const qtyCol = getColByKeyword(numericCols, ['qty', 'quantity', 'stock', 'available']);
    const categoryCol = getColByKeyword(categoricalCols, ['category', 'group']);

    if (categoryCol && qtyCol) {
      recommendations.push({
        chartType: 'bar',
        title: `Stock Levels by Category`,
        xAxis: categoryCol,
        yAxis: qtyCol,
        reason: `Displays physical stock volumes per product category for reorder diagnostics.`
      });
    }
  } else if (datasetTypeName === 'Finance Dataset') {
    const catCol = getColByKeyword(categoricalCols, ['category', 'type', 'description', 'account']);
    const amountCol = getColByKeyword(numericCols, ['amount', 'expense', 'cost', 'transaction', 'value']);

    if (catCol && amountCol) {
      recommendations.push({
        chartType: 'pie',
        title: `Expenses Distribution by Category`,
        xAxis: catCol,
        yAxis: amountCol,
        reason: `Highlights key outgoing expenditure channels to spot overhead and savings opportunities.`
      });
    }
  } else if (datasetTypeName === 'Operations Dataset') {
    const machineCol = getColByKeyword(categoricalCols, ['machine', 'equipment', 'line']);
    const downtimeCol = getColByKeyword(numericCols, ['downtime', 'defect', 'error', 'maintenance']);

    if (machineCol && downtimeCol) {
      recommendations.push({
        chartType: 'bar',
        title: `Equipment Downtime by Unit`,
        xAxis: machineCol,
        yAxis: downtimeCol,
        reason: `Visualizes production downtime or defect rates to optimize maintenance cycles.`
      });
    }
  }

  // 2. Generic Heuristics (to fill remaining spots up to a maximum of 4 suggestions)
  
  // Date + Numeric -> Line chart (Trend)
  if (dateCols.length > 0 && numericCols.length > 0 && recommendations.length < 4) {
    const dateCol = dateCols[0];
    const numCol = getColByKeyword(numericCols, ['sales', 'revenue', 'amount', 'total']) || numericCols[0];
    // Avoid repeating
    const exists = recommendations.some(r => r.xAxis === dateCol && r.yAxis === numCol);
    if (!exists) {
      recommendations.push({
        chartType: 'line',
        title: `${numCol} Timeline Performance`,
        xAxis: dateCol,
        yAxis: numCol,
        reason: `Tracks changes and visualizes time-series trends of ${numCol} values over operational timelines.`
      });
    }
  }

  // Categorical + Numeric -> Bar Chart
  if (categoricalCols.length > 0 && numericCols.length > 0 && recommendations.length < 4) {
    const catCol = categoricalCols[0];
    const numCol = numericCols.find(n => !recommendations.some(r => r.yAxis === n)) || numericCols[0];
    const exists = recommendations.some(r => r.xAxis === catCol && r.yAxis === numCol);
    if (!exists) {
      recommendations.push({
        chartType: 'bar',
        title: `${numCol} breakdown by ${catCol}`,
        xAxis: catCol,
        yAxis: numCol,
        reason: `Compares metric weights of ${numCol} categorized by the ${catCol} dimension.`
      });
    }
  }

  // Categorical -> Pie Chart
  if (categoricalCols.length > 0 && recommendations.length < 4) {
    const catCol = categoricalCols.find(c => !recommendations.some(r => r.xAxis === c)) || categoricalCols[0];
    const exists = recommendations.some(r => r.xAxis === catCol);
    if (!exists) {
      recommendations.push({
        chartType: 'pie',
        title: `Item Proportion by ${catCol}`,
        xAxis: catCol,
        yAxis: 'Count',
        reason: `Breaks down category frequencies to highlight the most common ${catCol} groups.`
      });
    }
  }

  // Two Numerics -> Comparison chart
  if (numericCols.length >= 2 && recommendations.length < 4) {
    const num1 = numericCols[0];
    const num2 = numericCols[1];
    recommendations.push({
      chartType: 'comparison',
      title: `${num1} vs ${num2} Comparison`,
      xAxis: num1,
      yAxis: num2,
      reason: `Plots bivariate values to compare the relationship and detect correlations between ${num1} and ${num2}.`
    });
  }

  return recommendations.slice(0, 4);
};

export default recommendCharts;
