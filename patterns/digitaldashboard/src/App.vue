<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import { dashboardUrl, projectStatuses, projectTotal, statusChartOptions } from "./projects.js";

const cards = [
  {
    title: "About the dashboard",
    description: "See how departments report digital projects and where to find procurement information, including tenders.",
    path: "/about",
  },
  {
    title: "Frequently asked questions",
    description: "Find answers to common questions about the dashboard and the projects it covers.",
    path: "/faq",
  },
  {
    title: "Glossary",
    description: "Look up terms used across the Digital Projects Dashboard.",
    path: "/glossary",
  },
];

const chartContainer = ref(null);
const chartUnavailable = ref(false);
let chart;

onMounted(async () => {
  const charts = await import("@matrix-cms/highcharts").catch((error) => {
    console.error("Could not load the project status chart.", error);
    chartUnavailable.value = true;
  });
  if (charts && chartContainer.value) {
    chart = charts.createChart(chartContainer.value, statusChartOptions(projectStatuses));
  }
});

onBeforeUnmount(() => chart?.destroy());
</script>

<template>
  <main id="content" class="qld-content-body">
    <div class="qld-banner qld-banner-grid banner-basic dark">
      <div class="container-fluid">
        <div class="banner-inner">
          <div class="banner-content">
            <h1 class="banner-title-wrap">
              <span class="banner-title">Digital Projects Dashboard</span>
            </h1>
            <div class="banner-abstract">
              Explore major Queensland Government digital projects that are improving services for Queenslanders.
            </div>
            <div class="banner-cta">
              <div class="cta-buttons">
                <a class="btn btn-primary" :href="`${dashboardUrl}/dashboard`">
                  <span class="btn-label-default">Explore dashboard</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="container my-40 my-lg-64">
      <div class="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
        <div v-for="card in cards" :key="card.path" class="col">
          <div class="card card-default default card-single-action h-100">
            <div class="card-body">
              <h2 class="card-title">
                <a class="stretched-link" :href="`${dashboardUrl}${card.path}`">{{ card.title }}</a>
              </h2>
              <div class="card-text"><p>{{ card.description }}</p></div>
            </div>
          </div>
        </div>
        <div class="col">
          <div class="card card-default default card-single-action h-100">
            <div class="card-body">
              <h2 class="card-title">
                <a class="stretched-link" :href="`${dashboardUrl}/projects`">Projects reported</a>
              </h2>
              <div class="card-text">
                <p><strong>{{ projectTotal }} projects</strong></p>
                <p>Browse the projects reported by departments and check how each one is tracking.</p>
              </div>
            </div>
          </div>
        </div>
        <div class="col-12 col-md-12 col-lg-8">
          <div class="card card-default default card-multi-action h-100">
            <div class="card-body">
              <h2 class="card-title">Projects by status</h2>
              <div class="card-text">
                <div ref="chartContainer" aria-hidden="true"></div>
                <p v-if="chartUnavailable" class="alert alert-info" role="status">
                  The chart could not load. The project counts are listed below.
                </p>
                <div class="table-responsive qld-table">
                  <table class="table">
                    <caption class="caption">UAT snapshot. Project counts are not live.</caption>
                    <thead>
                      <tr><th scope="col">Status</th><th scope="col">Projects</th></tr>
                    </thead>
                    <tbody>
                      <tr v-for="status in projectStatuses" :key="status.key">
                        <th scope="row">
                          <a :href="`${dashboardUrl}/projects?ProjectStatus${status.filter}=${status.filter}`">
                            {{ status.label }}
                          </a>
                        </th>
                        <td>{{ status.count }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
            <div class="card-footer">
              <a :href="`${dashboardUrl}/dashboard`">View projects dashboard</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>
