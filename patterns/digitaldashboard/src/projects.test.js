import assert from "node:assert/strict";
import { test } from "node:test";
import { statusChartOptions } from "./projects.js";

test("the project chart keeps each link's count in display order and scales to the largest count", () => {
  const options = statusChartOptions([
    { label: "On track", count: 8, key: "on-track" },
    { label: "Closely monitored", count: 20, key: "closely-monitored" },
    { label: "Action required", count: 2, key: "action-required" },
  ]);

  assert.deepEqual(options.xAxis.categories, ["On track", "Closely monitored", "Action required"]);
  assert.notEqual(options.xAxis.visible, false, "category labels must render without an HTML overlay");
  assert.equal(options.plotOptions.bar.dataLabels.enabled, true, "bars label their own counts");
  assert.deepEqual(options.series[0].data, [8, 20, 2]);
  assert.equal(options.yAxis.min, 0);
  assert.equal(options.yAxis.max, 20);
  assert.equal(options.yAxis.endOnTick, false);
});

test("an all-zero snapshot leaves the chart with an empty, non-zero range", () => {
  const options = statusChartOptions([{ label: "On track", count: 0, key: "on-track" }]);

  assert.equal(options.series[0].data[0], 0);
  assert.ok(options.yAxis.max > options.yAxis.min);
});
