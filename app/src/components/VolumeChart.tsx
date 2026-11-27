import React, { useState } from 'react';
import { LayoutChangeEvent, StyleSheet, View } from 'react-native';
import Svg, { Line, Rect, Text as SvgText } from 'react-native-svg';
import { colors, fonts, space } from '@/theme/tokens';
import { Unit } from '@/types';
import { formatVolume } from '@/utils/format';

export type DailyVolumePoint = {
  label: string;
  volume: number;
  isToday: boolean;
};

type Props = {
  data: DailyVolumePoint[];
  unit: Unit;
};

const CHART_HEIGHT = 112;
const TOP_PAD = 18;
const BOTTOM_PAD = 22;
const BAR_MAX_H = CHART_HEIGHT - TOP_PAD - BOTTOM_PAD;

export function VolumeChart({ data, unit }: Props) {
  const [width, setWidth] = useState(300);
  const max = Math.max(...data.map((d) => d.volume), 1);

  const onLayout = (e: LayoutChangeEvent) => {
    const next = Math.floor(e.nativeEvent.layout.width);
    if (next > 0 && next !== width) setWidth(next);
  };

  const count = Math.max(data.length, 1);
  const slot = width / count;
  const barW = Math.min(28, Math.max(14, slot * 0.48));
  const baselineY = TOP_PAD + BAR_MAX_H;

  return (
    <View
      onLayout={onLayout}
      style={styles.wrap}
      accessibilityLabel={`Grafik volume mingguan 7 hari dalam ${unit}`}
    >
      <Svg width={width} height={CHART_HEIGHT}>
        <Line
          x1={0}
          y1={baselineY}
          x2={width}
          y2={baselineY}
          stroke={colors.outline}
          strokeWidth={1}
        />
        {data.map((d, i) => {
          const cx = slot * i + slot / 2;
          const x = cx - barW / 2;
          const hasVol = d.volume > 0;
          const barH = hasVol ? Math.max(6, Math.round((d.volume / max) * BAR_MAX_H)) : 4;
          const y = baselineY - barH;
          return (
            <React.Fragment key={d.label}>
              {hasVol ? (
                <SvgText
                  x={cx}
                  y={y - 5}
                  fontSize={9}
                  fontFamily={fonts.mono}
                  fill={d.isToday ? colors.primary : colors.onSurfaceMuted}
                  textAnchor="middle"
                >
                  {formatVolume(d.volume, unit)}
                </SvgText>
              ) : null}
              <Rect
                x={x}
                y={y}
                width={barW}
                height={barH}
                rx={4}
                fill={hasVol ? colors.primary : colors.surface2}
                opacity={hasVol ? (d.isToday ? 1 : 0.72) : 1}
              />
              <SvgText
                x={cx}
                y={CHART_HEIGHT - 5}
                fontSize={10}
                fontFamily={d.isToday ? fonts.semiBold : fonts.medium}
                fill={d.isToday ? colors.primary : colors.onSurfaceMuted}
                textAnchor="middle"
              >
                {d.label}
              </SvgText>
            </React.Fragment>
          );
        })}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%', paddingTop: space.xs },
});
