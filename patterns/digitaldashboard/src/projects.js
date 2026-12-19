export const dashboardUrl = "https://www.qld.gov.au/digitalprojectsdashboard-uat";

export const projectStatuses = [
  { key: "on-track", label: "On track", count: 98, filter: "G" },
  { key: "closely-monitored", label: "Closely monitored", count: 21, filter: "A" },
  { key: "action-required", label: "Action required", count: 7, filter: "R" },
];

export const projectTotal = projectStatuses.reduce((total, { count }) => total + count, 0);

export function statusChartOptions(statuses) {
  const data = statuses.map(({ count }) => count);

  return {
    type: "bar",
    title: "Project counts",
    chart: { height: 190, spacingRight: 36, backgroundColor: "transparent" },
    credits: { enabled: false },
    legend: { enabled: false },
    tooltip: { enabled: false },
    // The table exposes the same counts and works without the chart.
    accessibility: { enabled: false },
    xAxis: { categories: statuses.map(({ label }) => label), title: { text: null } },
    yAxis: { min: 0, max: Math.max(1, ...data), endOnTick: false, visible: false },
    plotOptions: {
      series: { animation: false, enableMouseTracking: false },
      bar: { dataLabels: { enabled: true, crop: false, overflow: "allow" } },
    },
    series: [{ name: "Projects", data }],
  };
}
