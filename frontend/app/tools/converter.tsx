import { Ionicons } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

import { InstrumentScreen } from "@/src/components/InstrumentScreen";
import { haptics } from "@/src/lib/haptics";
import { historyStore } from "@/src/lib/history";
import { useTheme } from "@/src/theme/ThemeContext";
import { radii, spacing, typography } from "@/src/theme/tokens";

interface Unit {
  label: string;
  short: string;
  toBase: (v: number) => number;
  fromBase: (v: number) => number;
}

interface Category {
  name: string;
  icon: string;
  units: Unit[];
}

const linear = (factor: number): Pick<Unit, "toBase" | "fromBase"> => ({
  toBase: (v) => v * factor,
  fromBase: (v) => v / factor,
});

const CATEGORIES: Category[] = [
  {
    name: "Length",
    icon: "resize-outline",
    units: [
      { label: "Meter", short: "m", ...linear(1) },
      { label: "Kilometer", short: "km", ...linear(1000) },
      { label: "Centimeter", short: "cm", ...linear(0.01) },
      { label: "Millimeter", short: "mm", ...linear(0.001) },
      { label: "Inch", short: "in", ...linear(0.0254) },
      { label: "Foot", short: "ft", ...linear(0.3048) },
      { label: "Yard", short: "yd", ...linear(0.9144) },
      { label: "Mile", short: "mi", ...linear(1609.344) },
    ],
  },
  {
    name: "Weight",
    icon: "barbell-outline",
    units: [
      { label: "Kilogram", short: "kg", ...linear(1) },
      { label: "Gram", short: "g", ...linear(0.001) },
      { label: "Pound", short: "lb", ...linear(0.453592) },
      { label: "Ounce", short: "oz", ...linear(0.0283495) },
      { label: "Tonne", short: "t", ...linear(1000) },
    ],
  },
  {
    name: "Temperature",
    icon: "thermometer-outline",
    units: [
      { label: "Celsius", short: "°C", toBase: (v) => v, fromBase: (v) => v },
      { label: "Fahrenheit", short: "°F", toBase: (v) => ((v - 32) * 5) / 9, fromBase: (v) => (v * 9) / 5 + 32 },
      { label: "Kelvin", short: "K", toBase: (v) => v - 273.15, fromBase: (v) => v + 273.15 },
    ],
  },
  {
    name: "Speed",
    icon: "speedometer-outline",
    units: [
      { label: "m/s", short: "m/s", ...linear(1) },
      { label: "km/h", short: "km/h", ...linear(0.277778) },
      { label: "mph", short: "mph", ...linear(0.44704) },
      { label: "Knots", short: "kn", ...linear(0.514444) },
    ],
  },
  {
    name: "Volume",
    icon: "beaker-outline",
    units: [
      { label: "Liter", short: "L", ...linear(1) },
      { label: "Milliliter", short: "mL", ...linear(0.001) },
      { label: "Gallon (US)", short: "gal", ...linear(3.78541) },
      { label: "Cup", short: "cup", ...linear(0.24) },
      { label: "Fluid Ounce", short: "fl oz", ...linear(0.0295735) },
    ],
  },
  {
    name: "Time",
    icon: "time-outline",
    units: [
      { label: "Second", short: "s", ...linear(1) },
      { label: "Minute", short: "min", ...linear(60) },
      { label: "Hour", short: "h", ...linear(3600) },
      { label: "Day", short: "d", ...linear(86400) },
    ],
  },
  {
    name: "Data",
    icon: "server-outline",
    units: [
      { label: "Byte", short: "B", ...linear(1) },
      { label: "Kilobyte", short: "KB", ...linear(1024) },
      { label: "Megabyte", short: "MB", ...linear(1048576) },
      { label: "Gigabyte", short: "GB", ...linear(1073741824) },
    ],
  },
  {
    name: "Pressure",
    icon: "cloud-outline",
    units: [
      { label: "Pascal", short: "Pa", ...linear(1) },
      { label: "hPa", short: "hPa", ...linear(100) },
      { label: "kPa", short: "kPa", ...linear(1000) },
      { label: "Bar", short: "bar", ...linear(100000) },
      { label: "PSI", short: "psi", ...linear(6894.76) },
    ],
  },
  {
    name: "Energy",
    icon: "flash-outline",
    units: [
      { label: "Joule", short: "J", ...linear(1) },
      { label: "Kilojoule", short: "kJ", ...linear(1000) },
      { label: "Calorie", short: "cal", ...linear(4.184) },
      { label: "kWh", short: "kWh", ...linear(3600000) },
    ],
  },
  {
    name: "Angle",
    icon: "triangle-outline",
    units: [
      { label: "Degree", short: "°", ...linear(1) },
      { label: "Radian", short: "rad", ...linear(57.2958) },
      { label: "Gradian", short: "gon", ...linear(0.9) },
    ],
  },
  {
    name: "Power",
    icon: "battery-charging-outline",
    units: [
      { label: "Watt", short: "W", ...linear(1) },
      { label: "Kilowatt", short: "kW", ...linear(1000) },
      { label: "Horsepower", short: "hp", ...linear(745.7) },
    ],
  },
  {
    name: "Area",
    icon: "square-outline",
    units: [
      { label: "Sq Meter", short: "m²", ...linear(1) },
      { label: "Sq Kilometer", short: "km²", ...linear(1000000) },
      { label: "Sq Foot", short: "ft²", ...linear(0.092903) },
      { label: "Acre", short: "acre", ...linear(4046.86) },
      { label: "Hectare", short: "ha", ...linear(10000) },
    ],
  },
  {
    name: "Currency",
    icon: "cash-outline",
    units: [
      { label: "US Dollar", short: "USD", ...linear(1) },
      { label: "Euro", short: "EUR", ...linear(1.08) },
      { label: "British Pound", short: "GBP", ...linear(1.27) },
      { label: "Japanese Yen", short: "JPY", ...linear(0.0067) },
      { label: "Indian Rupee", short: "INR", ...linear(0.012) },
      { label: "Canadian Dollar", short: "CAD", ...linear(0.74) },
    ],
  },
];

export default function ConverterScreen() {
  const { palette } = useTheme();
  const [catIdx, setCatIdx] = useState(0);
  const [fromIdx, setFromIdx] = useState(0);
  const [toIdx, setToIdx] = useState(1);
  const [input, setInput] = useState("1");

  const cat = CATEGORIES[catIdx];
  const result = useMemo(() => {
    const n = parseFloat(input);
    if (Number.isNaN(n)) return "—";
    const base = cat.units[fromIdx].toBase(n);
    const out = cat.units[toIdx].fromBase(base);
    return out.toLocaleString(undefined, { maximumFractionDigits: 6 });
  }, [input, cat, fromIdx, toIdx]);

  const swap = () => {
    haptics.selection();
    setFromIdx(toIdx);
    setToIdx(fromIdx);
  };

  const handleSave = async () => {
    haptics.success();
    await historyStore.save({
      tool: "converter",
      value: `${input} ${cat.units[fromIdx].short} → ${result} ${cat.units[toIdx].short}`,
      unit: cat.name,
    });
  };

  return (
    <InstrumentScreen title="Converter" subtitle={cat.name} testID="tool-converter">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: spacing.screen, gap: 8 }}
      >
        {CATEGORIES.map((c, i) => (
          <Pressable
            key={c.name}
            testID={`converter-cat-${c.name}`}
            onPress={() => {
              haptics.selection();
              setCatIdx(i);
              setFromIdx(0);
              setToIdx(1);
            }}
            style={[
              styles.catChip,
              {
                backgroundColor: i === catIdx ? palette.accentYellow : palette.surface,
                borderColor: i === catIdx ? palette.accentYellow : palette.border,
              },
            ]}
          >
            <Ionicons name={c.icon as never} size={14} color={i === catIdx ? "#000" : palette.textPrimary} />
            <Text style={{ color: i === catIdx ? "#000" : palette.textPrimary, fontWeight: "600", marginLeft: 6, fontSize: 13 }}>
              {c.name}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <View style={styles.body}>
        <View style={[styles.panel, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <Text style={[typography.caption, { color: palette.textSecondary }]}>From</Text>
          <View style={styles.panelRow}>
            <TextInput
              testID="converter-input"
              value={input}
              onChangeText={setInput}
              keyboardType="decimal-pad"
              style={[styles.input, { color: palette.textPrimary }]}
              placeholderTextColor={palette.textSecondary}
            />
            <Text style={[styles.unitText, { color: palette.accentYellow }]}>{cat.units[fromIdx].short}</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
            {cat.units.map((u, i) => (
              <Pressable
                key={u.short}
                onPress={() => {
                  haptics.selection();
                  setFromIdx(i);
                }}
                style={[
                  styles.unitChip,
                  {
                    backgroundColor: i === fromIdx ? `${palette.accentYellow}33` : "transparent",
                    borderColor: i === fromIdx ? palette.accentYellow : palette.border,
                  },
                ]}
              >
                <Text style={{ color: palette.textPrimary, fontSize: 12, fontWeight: "500" }}>{u.short}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        <View style={styles.swapWrap}>
          <Pressable
            testID="converter-swap"
            onPress={swap}
            style={({ pressed }) => [
              styles.swapBtn,
              { backgroundColor: palette.surface, borderColor: palette.border, opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Ionicons name="swap-vertical" size={20} color={palette.textPrimary} />
          </Pressable>
        </View>

        <View style={[styles.panel, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <Text style={[typography.caption, { color: palette.textSecondary }]}>To</Text>
          <View style={styles.panelRow}>
            <Text style={[styles.input, { color: palette.textPrimary }]} testID="converter-result">
              {result}
            </Text>
            <Text style={[styles.unitText, { color: palette.accentGreen }]}>{cat.units[toIdx].short}</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
            {cat.units.map((u, i) => (
              <Pressable
                key={u.short}
                onPress={() => {
                  haptics.selection();
                  setToIdx(i);
                }}
                style={[
                  styles.unitChip,
                  {
                    backgroundColor: i === toIdx ? `${palette.accentGreen}33` : "transparent",
                    borderColor: i === toIdx ? palette.accentGreen : palette.border,
                  },
                ]}
              >
                <Text style={{ color: palette.textPrimary, fontSize: 12, fontWeight: "500" }}>{u.short}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        <Pressable
          testID="converter-save"
          onPress={handleSave}
          style={({ pressed }) => [styles.saveBtn, { backgroundColor: palette.accentYellow, opacity: pressed ? 0.8 : 1 }]}
        >
          <Ionicons name="bookmark-outline" size={16} color="#000" />
          <Text style={{ color: "#000", fontWeight: "700", marginLeft: 6 }}>Save</Text>
        </Pressable>

        {cat.name === "Currency" ? (
          <Text style={[typography.caption, { color: palette.textTertiary, textAlign: "center", marginTop: spacing.md }]}>
            Rates approximate — refresh online for live data
          </Text>
        ) : null}
      </View>
    </InstrumentScreen>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: spacing.screen, paddingTop: spacing.md, gap: spacing.sm },
  catChip: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, borderWidth: 1 },
  panel: { padding: spacing.md, borderRadius: radii.card, borderWidth: 1, gap: 8 },
  panelRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  input: { fontSize: 36, fontWeight: "300", fontVariant: ["tabular-nums"], flex: 1, paddingVertical: 0 },
  unitText: { fontSize: 18, fontWeight: "600" },
  unitChip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, borderWidth: 1 },
  swapWrap: { alignItems: "center", marginVertical: -spacing.xs },
  swapBtn: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  saveBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", paddingVertical: 14, borderRadius: radii.button, marginTop: spacing.sm },
});
