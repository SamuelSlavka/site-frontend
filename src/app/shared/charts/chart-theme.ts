import type { EChartsOption, LineSeriesOption, XAXisComponentOption, YAXisComponentOption } from 'echarts';

/** Mirrors the CSS variables in tailwind.css (ECharts draws on canvas, so it cannot read them). */
export const CHART_COLORS = {
  primary: '#a1a6f5',
  secondary: '#6cc4d9',
  text: '#8e8e9c',
  foreground: '#ececf1',
  grid: 'rgb(255 255 255 / 6%)',
  axis: 'rgb(255 255 255 / 10%)',
  tooltip: '#1b1b20',
} as const;

const FONT = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

export const chartBase: EChartsOption = {
  backgroundColor: 'transparent',
  textStyle: { fontFamily: FONT, color: CHART_COLORS.text },
  animationDuration: 600,
  animationEasing: 'cubicOut',
};

export const chartTooltip: EChartsOption['tooltip'] = {
  trigger: 'axis',
  backgroundColor: CHART_COLORS.tooltip,
  borderColor: CHART_COLORS.axis,
  borderWidth: 1,
  padding: [8, 12],
  textStyle: { color: CHART_COLORS.foreground, fontFamily: FONT, fontSize: 12 },
  extraCssText: 'border-radius: 10px; box-shadow: 0 8px 24px rgb(0 0 0 / 40%);',
  axisPointer: { type: 'line', lineStyle: { color: CHART_COLORS.axis } },
};

export const chartLegend: EChartsOption['legend'] = {
  top: 0,
  right: 0,
  icon: 'roundRect',
  itemWidth: 10,
  itemHeight: 10,
  itemGap: 16,
  textStyle: { color: CHART_COLORS.text, fontSize: 12 },
};

export const timeXAxis: XAXisComponentOption = {
  type: 'time',
  axisLine: { lineStyle: { color: CHART_COLORS.axis } },
  axisTick: { show: false },
  axisLabel: { color: CHART_COLORS.text, fontSize: 11, hideOverlap: true },
  splitLine: { show: false },
};

/** Units go into the tick labels (e.g. `{value}°`) so axis names never collide with the legend. */
export function valueYAxis(
  formatter: string | ((value: number) => string),
  showGrid: boolean,
  bounds: Pick<YAXisComponentOption, 'min' | 'max'> = {},
): YAXisComponentOption {
  return {
    type: 'value',
    scale: true,
    ...bounds,
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: { color: CHART_COLORS.text, fontSize: 11, formatter },
    splitLine: { show: showGrid, lineStyle: { color: CHART_COLORS.grid } },
  };
}

/** Smooth line with a soft gradient fill. */
export function areaLine(color: string, yAxisIndex: number, name = ''): LineSeriesOption {
  return {
    name,
    type: 'line',
    yAxisIndex,
    color,
    smooth: true,
    showSymbol: false,
    lineStyle: { width: 2 },
    areaStyle: {
      color: {
        type: 'linear',
        x: 0,
        y: 0,
        x2: 0,
        y2: 1,
        colorStops: [
          { offset: 0, color: `${color}40` },
          { offset: 1, color: `${color}00` },
        ],
      },
    },
  };
}

/** Thin dashed line for the secondary series. */
export function dashedLine(color: string, yAxisIndex: number, name = ''): LineSeriesOption {
  return {
    name,
    type: 'line',
    yAxisIndex,
    color,
    smooth: true,
    showSymbol: false,
    lineStyle: { width: 1.5, type: 'dashed' },
  };
}
