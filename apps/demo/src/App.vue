<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import { formatDate } from "@project-kit/utils";
import { createChart } from "@project-kit/highcharts";

const today = formatDate(new Date());
const chartContainer = ref(null);
let chart = null;

onMounted(() => {
  if (chartContainer.value) {
    chart = createChart(chartContainer.value, {
      type: "column",
      title: "Sample Revenue Data",
      series: [
        {
          name: "Revenue",
          data: [29.9, 71.5, 106.4, 129.2, 144.0, 176.0, 135.6, 148.5, 216.4, 194.1, 95.6, 54.4]
        }
      ],
      xAxis: {
        categories: [
          "Jan", "Feb", "Mar", "Apr", "May", "Jun",
          "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
        ]
      },
      yAxis: {
        title: { text: "Revenue (K)" }
      }
    });
  }
});

onBeforeUnmount(() => {
  if (chart) {
    chart.destroy();
  }
});
</script>

<template>
  <h1>Project Kit demo</h1>
  <p>
    An example app built with Vue, Vite and Turborepo. Edit
    <code>apps/demo/src/App.vue</code> and save to see it update.
  </p>
  <p>Today is {{ today }}, formatted by the shared <code>@project-kit/utils</code> package.</p>

  <section class="chart-section">
    <h2>Chart Example</h2>
    <p>This chart is created using the <code>@project-kit/highcharts</code> package.</p>
    <div ref="chartContainer" class="chart-container"></div>
  </section>
</template>

<style scoped>
.chart-section {
  margin-top: 2rem;
  padding: 1rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  background-color: #fafafa;
}

.chart-container {
  width: 100%;
  height: 400px;
  margin-top: 1rem;
}
</style>
