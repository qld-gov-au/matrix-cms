import lightTokens from '@matrix-cms/design-tokens/tokens/light' with { type: 'json' };
import darkTokens from '@matrix-cms/design-tokens/tokens/dark' with { type: 'json' };

const tokenSets = { light: lightTokens, dark: darkTokens };

/**
 * Colour modes available for the Matrix CMS chart theme
 * @type {string[]}
 */
export const themeModes = Object.keys(tokenSets);

function toColor(token, path) {
  const value = token?.$value;
  if (token?.$type !== 'color' || !value?.hex) {
    throw new Error(`Design token "${path}" is missing or is not a colour`);
  }
  if (value.alpha === undefined || value.alpha >= 1) return value.hex;
  const [r, g, b] = value.components.map(c => Math.round(c * 255));
  return `rgba(${r}, ${g}, ${b}, ${Number(value.alpha.toFixed(2))})`;
}

// Figma exports scale steps as "01", "02", ... in arbitrary order
function toScale(group, path) {
  if (!group) throw new Error(`Design token group "${path}" is missing`);
  return Object.keys(group)
    .filter(key => !key.startsWith('$'))
    .sort((a, b) => Number(a) - Number(b))
    .map(key => toColor(group[key], `${path}/${key}`));
}

function tokensFor(mode) {
  const tokens = tokenSets[mode];
  if (!tokens) {
    throw new Error(`Unknown theme mode "${mode}". Available modes: ${themeModes.join(', ')}`);
  }
  return tokens.Color;
}

/**
 * Colour scales from the design tokens, e.g. for colorAxis stops or custom series colours
 * @param {string} [mode='light'] - 'light' or 'dark'
 * @returns {{categorical: string[], diverging: string[], monochromatic: string[]}}
 */
export function getPalette(mode = 'light') {
  const color = tokensFor(mode);
  return {
    categorical: toScale(color.Categorical, 'Color/Categorical'),
    diverging: toScale(color.Diverging, 'Color/Diverging'),
    monochromatic: toScale(color.Monochromatic, 'Color/Monochromatic')
  };
}

/**
 * Highcharts options for the Matrix CMS theme, built from the design tokens
 * @param {string} [mode='light'] - 'light' or 'dark'
 * @returns {Object} Highcharts theme options
 */
export function getTheme(mode = 'light') {
  const general = tokensFor(mode).General ?? {};
  const get = name => toColor(general[name], `Color/General/${name}`);

  const background = get('background');
  const labels = get('Labels');
  const grid = get('Grid');
  const axisBorder = get('AxisBorder');

  const axis = {
    gridLineColor: grid,
    lineColor: axisBorder,
    tickColor: axisBorder,
    minorGridLineColor: grid,
    labels: { style: { color: labels } },
    title: { style: { color: get('AxisTitles') } }
  };

  return {
    colors: getPalette(mode).categorical,
    chart: { backgroundColor: background },
    title: { style: { color: get('Title') } },
    subtitle: { style: { color: get('Subtitle') } },
    xAxis: axis,
    yAxis: axis,
    legend: {
      itemStyle: { color: labels },
      itemHoverStyle: { color: labels },
      title: { style: { color: labels } }
    },
    tooltip: {
      backgroundColor: background,
      style: { color: labels }
    },
    pane: { background: { backgroundColor: get('Pane') } },
    // Columns, bars and pie slices are outlined in the background colour (Highcharts defaults to white)
    plotOptions: { series: { borderColor: background } }
  };
}
