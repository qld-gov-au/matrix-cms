/**
 * Example demonstrating how to use the @project-kit/highcharts package
 */
import { createChart, createChartManager, createResponsiveChart } from '@project-kit/highcharts';

// ============================================================================
// BASIC CHART CREATION
// ============================================================================

export function exampleBasicLineChart() {
  const container = document.getElementById('line-chart');
  
  return createChart(container, {
    type: 'line',
    title: 'Monthly Sales',
    series: [{
      name: 'Sales',
      data: [100, 150, 120, 200, 180, 220, 190]
    }],
    xAxis: {
      categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul']
    }
  });
}

// ============================================================================
// BAR CHART
// ============================================================================

export function exampleBarChart() {
  const container = document.getElementById('bar-chart');
  
  return createChart(container, {
    type: 'bar',
    title: 'Revenue by Region',
    series: [{
      name: 'Revenue (2024)',
      data: [25000, 35000, 28000, 42000, 38000]
    }],
    xAxis: {
      categories: ['North', 'South', 'East', 'West', 'Central']
    },
    yAxis: {
      title: { text: 'Revenue ($)' }
    }
  });
}

// ============================================================================
// PIE CHART
// ============================================================================

export function examplePieChart() {
  const container = document.getElementById('pie-chart');
  
  return createChart(container, {
    type: 'pie',
    title: 'Market Share by Company',
    series: [{
      data: [
        { name: 'Company A', y: 45 },
        { name: 'Company B', y: 30 },
        { name: 'Company C', y: 15 },
        { name: 'Company D', y: 10 }
      ]
    }],
    plotOptions: {
      pie: {
        dataLabels: {
          enabled: true,
          format: '<b>{point.name}</b>: {point.percentage:.1f}%'
        }
      }
    }
  });
}

// ============================================================================
// MULTIPLE SERIES
// ============================================================================

export function exampleMultipleSeries() {
  const container = document.getElementById('multi-series-chart');
  
  return createChart(container, {
    type: 'line',
    title: 'Revenue Comparison (2023 vs 2024)',
    subtitle: 'Year-over-year growth',
    series: [
      {
        name: '2023',
        data: [100, 120, 110, 140, 130, 160, 180, 170]
      },
      {
        name: '2024',
        data: [120, 150, 140, 180, 170, 210, 240, 220]
      }
    ],
    xAxis: {
      categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug']
    },
    yAxis: {
      title: { text: 'Revenue (K)' }
    },
    legend: {
      layout: 'horizontal',
      align: 'bottom',
      verticalAlign: 'bottom'
    }
  });
}

// ============================================================================
// AREA CHART WITH CUSTOM STYLING
// ============================================================================

export function exampleStyledAreaChart() {
  const container = document.getElementById('area-chart');
  
  return createChart(container, {
    type: 'area',
    title: 'User Growth',
    colors: ['#2196F3', '#4CAF50'],
    series: [
      {
        name: 'Free Users',
        data: [100, 150, 200, 280, 350, 420, 500]
      },
      {
        name: 'Premium Users',
        data: [10, 20, 35, 55, 85, 130, 180]
      }
    ],
    xAxis: {
      categories: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6', 'Week 7']
    },
    yAxis: {
      title: { text: 'User Count' }
    },
    plotOptions: {
      area: {
        stacking: 'normal',
        lineWidth: 2
      }
    }
  });
}

// ============================================================================
// MANAGING MULTIPLE CHARTS
// ============================================================================

export function exampleChartManager() {
  const manager = createChartManager();

  // Create first chart
  const chart1 = manager.create(
    document.getElementById('managed-chart-1'),
    {
      type: 'column',
      title: 'Q1 Sales',
      series: [{
        name: 'Sales',
        data: [5000, 6000, 7500]
      }],
      xAxis: { categories: ['Jan', 'Feb', 'Mar'] }
    },
    'q1-chart'
  );

  // Create second chart
  const chart2 = manager.create(
    document.getElementById('managed-chart-2'),
    {
      type: 'column',
      title: 'Q2 Sales',
      series: [{
        name: 'Sales',
        data: [7000, 8000, 9500]
      }],
      xAxis: { categories: ['Apr', 'May', 'Jun'] }
    },
    'q2-chart'
  );

  // Later: update a specific chart
  setTimeout(() => {
    chart1.update({
      series: [{
        name: 'Sales (Updated)',
        data: [5500, 6500, 8000]
      }]
    });
  }, 2000);

  return manager;
}

// ============================================================================
// RESPONSIVE CHART
// ============================================================================

export function exampleResponsiveChart() {
  const container = document.getElementById('responsive-chart');
  
  return createResponsiveChart(container, {
    type: 'line',
    title: 'Responsive Chart Example',
    subtitle: 'Adapts to screen size',
    series: [{
      name: 'Mobile Users',
      data: [100, 200, 150, 300, 250, 400, 350]
    }],
    xAxis: {
      categories: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    }
  });
}

// ============================================================================
// DYNAMIC DATA UPDATE
// ============================================================================

export function exampleDynamicUpdate() {
  const container = document.getElementById('dynamic-chart');
  
  const chart = createChart(container, {
    type: 'line',
    title: 'Real-time Data',
    series: [{
      name: 'Temperature',
      data: [20, 21, 22, 23, 22]
    }],
    xAxis: {
      categories: ['12:00', '12:15', '12:30', '12:45', '13:00']
    }
  });

  // Simulate real-time updates
  let dataPoint = 5;
  const updateInterval = setInterval(() => {
    chart.addSeries({
      name: `Point ${dataPoint}`,
      data: [Math.random() * 30]
    });
    dataPoint++;
    
    if (dataPoint > 10) {
      clearInterval(updateInterval);
    }
  }, 1000);

  return chart;
}

// ============================================================================
// INITIALIZATION
// ============================================================================

export function initAllExamples() {
  console.log('Initializing Highcharts examples...');
  
  exampleBasicLineChart();
  exampleBarChart();
  examplePieChart();
  exampleMultipleSeries();
  exampleStyledAreaChart();
  exampleChartManager();
  exampleResponsiveChart();
  exampleDynamicUpdate();
  
  console.log('✅ All charts initialized!');
}
