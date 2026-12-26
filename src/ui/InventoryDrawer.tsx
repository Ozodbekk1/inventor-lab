import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COMPONENT_LIST } from '../core/components/catalog';
import { ComponentCategory, ComponentType } from '../core/components/types';
import { useLabStore } from '../store/useLabStore';
import { THEME } from './theme';

interface InventoryDrawerProps {
  visible: boolean;
  onClose: () => void;
}

const CATEGORIES: Array<{ id: 'all' | ComponentCategory; label: string }> = [
  { id: 'all', label: `All (${COMPONENT_LIST.length})` },
  { id: 'power', label: 'Power' },
  { id: 'microcontrollers', label: 'MCU & SBC' },
  { id: 'prototyping', label: 'Boards' },
  { id: 'passive', label: 'Passive' },
  { id: 'output', label: 'Output' },
  { id: 'input', label: 'Input' },
  { id: 'sensors', label: 'Sensors' },
  { id: 'actuators', label: 'Actuators' },
  { id: 'robotics', label: 'Robotics' },
];

const ICON_FALLBACKS: Partial<
  Record<ComponentType, { icon: keyof typeof Ionicons.glyphMap; color: string }>
> = {
  esp32_devkit: { icon: 'wifi-outline', color: '#38BDF8' },
  raspberry_pi: { icon: 'hardware-chip-outline', color: '#EC4899' },
  solar_panel: { icon: 'sunny-outline', color: '#0284C7' },
  capacitor: { icon: 'battery-charging-outline', color: '#3B82F6' },
  potentiometer: { icon: 'options-outline', color: '#06B6D4' },
  relay_module: { icon: 'git-branch-outline', color: '#3B82F6' },
  rgb_led: { icon: 'color-palette-outline', color: '#A855F7' },
  buzzer: { icon: 'volume-high-outline', color: '#F59E0B' },
  lcd_1602: { icon: 'tv-outline', color: '#22C55E' },
  sensor_ultrasonic: { icon: 'radio-outline', color: '#0EA5E9' },
  sensor_temp_humidity: { icon: 'thermometer-outline', color: '#38BDF8' },
  sensor_soil_moisture: { icon: 'water-outline', color: '#10B981' },
  sensor_light: { icon: 'flashlight-outline', color: '#FACC15' },
  sensor_pir: { icon: 'walk-outline', color: '#F97316' },
  dc_motor: { icon: 'cog-outline', color: '#EAB308' },
  servo_motor: { icon: 'compass-outline', color: '#3B82F6' },
  cooling_fan: { icon: 'aperture-outline', color: '#06B6D4' },
  water_pump: { icon: 'rainy-outline', color: '#0EA5E9' },
  robot_chassis: { icon: 'car-sport-outline', color: '#F43F5E' },
};

const HardwarePreviewBadge: React.FC<{ type: ComponentType }> = ({ type }) => {
  switch (type) {
    case 'battery_9v':
      return (
        <View style={previewStyles.batteryWrap}>
          <View style={previewStyles.batteryCopper} />
          <View style={previewStyles.batteryBlack} />
        </View>
      );
    case 'arduino_uno':
      return (
        <View style={previewStyles.arduinoWrap}>
          <View style={previewStyles.arduinoUsb} />
          <View style={previewStyles.arduinoChip} />
        </View>
      );
    case 'breadboard_mini':
      return (
        <View style={previewStyles.bbWrap}>
          <View style={previewStyles.bbRedLine} />
          <View style={previewStyles.bbTrench} />
          <View style={previewStyles.bbBlueLine} />
        </View>
      );
    case 'resistor':
      return (
        <View style={previewStyles.resWrap}>
          <View style={previewStyles.resWire} />
          <View style={previewStyles.resBody}>
            <View style={[previewStyles.resBand, { backgroundColor: '#EA580C' }]} />
            <View style={[previewStyles.resBand, { backgroundColor: '#EA580C' }]} />
            <View style={[previewStyles.resBand, { backgroundColor: '#78350F' }]} />
            <View style={[previewStyles.resBand, { backgroundColor: '#D4AF37' }]} />
          </View>
          <View style={previewStyles.resWire} />
        </View>
      );
    case 'led':
      return (
        <View style={previewStyles.ledWrap}>
          <View style={previewStyles.ledDome} />
          <View style={previewStyles.ledLegs}>
            <View style={[previewStyles.ledLeg, { height: 10 }]} />
            <View style={[previewStyles.ledLeg, { height: 7 }]} />
          </View>
        </View>
      );
    case 'push_button':
      return (
        <View style={previewStyles.btnWrap}>
          <View style={previewStyles.btnCap} />
        </View>
      );
    case 'toggle_switch':
      return (
        <View style={previewStyles.swWrap}>
          <View style={previewStyles.swTrack}>
            <View style={previewStyles.swKnob} />
          </View>
        </View>
      );
    default: {
      const meta = ICON_FALLBACKS[type] ?? {
        icon: 'hardware-chip-outline' as const,
        color: THEME.primary,
      };
      return (
        <View
          style={[
            previewStyles.iconBadge,
            { borderColor: `${meta.color}55`, backgroundColor: `${meta.color}1C` },
          ]}
        >
          <Ionicons name={meta.icon} size={16} color={meta.color} />
        </View>
      );
    }
  }
};

export const InventoryDrawer: React.FC<InventoryDrawerProps> = ({
  visible,
  onClose,
}) => {
  const { height } = useWindowDimensions();
  const isCompact = height < 520;
  const [category, setCategory] = useState<'all' | ComponentCategory>('all');
  const addComponent = useLabStore((s) => s.addComponent);

  if (!visible) return null;

  const filtered =
    category === 'all'
      ? COMPONENT_LIST
      : COMPONENT_LIST.filter((c) => c.category === category);

  const handlePlace = (type: ComponentType) => {
    addComponent(type);
    onClose();
  };

  return (
    <View style={[styles.drawer, isCompact && styles.drawerCompact]}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Ionicons name="hardware-chip-outline" size={16} color={THEME.primary} />
          <Text style={styles.title}>
            Hardware Parts Tray ({filtered.length})
          </Text>
        </View>
        <Pressable onPress={onClose} style={styles.closeBtn}>
          <Ionicons name="close" size={16} color={THEME.textMuted} />
          <Text style={styles.closeText}>Close</Text>
        </Pressable>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabs}
      >
        {CATEGORIES.map((cat) => (
          <Pressable
            key={cat.id}
            onPress={() => setCategory(cat.id)}
            style={[styles.tab, category === cat.id && styles.tabActive]}
          >
            <Text style={[styles.tabText, category === cat.id && styles.tabTextActive]}>
              {cat.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.cards}
      >
        {filtered.map((item) => (
          <Pressable
            key={item.type}
            accessibilityLabel={`Add ${item.name}`}
            onPress={() => handlePlace(item.type)}
            style={styles.card}
          >
            <View style={styles.cardHeader}>
              <HardwarePreviewBadge type={item.type} />
              <View style={styles.specPill}>
                <Text style={styles.specText}>{item.specBadge}</Text>
              </View>
            </View>
            <Text style={styles.cardTitle} numberOfLines={1}>
              {item.name}
            </Text>
            <Text style={styles.cardDesc} numberOfLines={2}>
              {item.description}
            </Text>
            <View style={styles.cardCtaRow}>
              <Ionicons name="add-circle" size={14} color={THEME.primary} />
              <Text style={styles.cardCta}>Place on Bench</Text>
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
};

const previewStyles = StyleSheet.create({
  iconBadge: {
    width: 34,
    height: 24,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  batteryWrap: {
    width: 34,
    height: 22,
    borderRadius: 4,
    overflow: 'hidden',
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#475569',
  },
  batteryCopper: {
    width: 11,
    height: '100%',
    backgroundColor: '#C97A2B',
  },
  batteryBlack: {
    flex: 1,
    backgroundColor: '#111827',
  },
  arduinoWrap: {
    width: 36,
    height: 24,
    borderRadius: 4,
    backgroundColor: '#007C84',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 3,
  },
  arduinoUsb: {
    width: 8,
    height: 10,
    backgroundColor: '#CBD5E1',
    borderRadius: 1,
  },
  arduinoChip: {
    width: 16,
    height: 7,
    backgroundColor: '#111827',
    borderRadius: 1,
  },
  bbWrap: {
    width: 36,
    height: 24,
    borderRadius: 4,
    backgroundColor: '#F1F5F9',
    justifyContent: 'space-between',
    padding: 3,
  },
  bbRedLine: { height: 2, backgroundColor: '#DC2626' },
  bbTrench: { height: 4, backgroundColor: '#CBD5E1' },
  bbBlueLine: { height: 2, backgroundColor: '#2563EB' },
  resWrap: {
    width: 36,
    height: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  resWire: { width: 6, height: 2, backgroundColor: '#CBD5E1' },
  resBody: {
    width: 22,
    height: 11,
    borderRadius: 4,
    backgroundColor: '#DEC195',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
  },
  resBand: { width: 2.5, height: '100%' },
  ledWrap: { width: 28, height: 24, alignItems: 'center', justifyContent: 'center' },
  ledDome: {
    width: 14,
    height: 14,
    borderTopLeftRadius: 7,
    borderTopRightRadius: 7,
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
    backgroundColor: '#EF4444',
  },
  ledLegs: { flexDirection: 'row', gap: 4 },
  ledLeg: { width: 2, backgroundColor: '#CBD5E1' },
  btnWrap: {
    width: 24,
    height: 24,
    borderRadius: 4,
    backgroundColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#1E293B',
  },
  btnCap: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#1E293B' },
  swWrap: {
    width: 34,
    height: 20,
    borderRadius: 4,
    backgroundColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  swTrack: {
    width: 24,
    height: 10,
    borderRadius: 3,
    backgroundColor: '#0F172A',
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingHorizontal: 2,
  },
  swKnob: { width: 9, height: 7, borderRadius: 2, backgroundColor: '#10B981' },
});

const styles = StyleSheet.create({
  drawer: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 62,
    backgroundColor: THEME.surfaceGlass,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: THEME.borderStrong,
    padding: 14,
    zIndex: 28,
  },
  drawerCompact: {
    bottom: 54,
    padding: 10,
    borderRadius: 15,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { color: THEME.text, fontSize: 14, fontWeight: '800' },
  closeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 9,
    backgroundColor: THEME.surfaceElevated,
  },
  closeText: { color: THEME.textMuted, fontSize: 12, fontWeight: '700' },
  tabs: { gap: 6, paddingBottom: 10 },
  tab: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: THEME.surfaceElevated,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  tabActive: { backgroundColor: THEME.primary, borderColor: THEME.primary },
  tabText: { color: THEME.textMuted, fontSize: 12, fontWeight: '700' },
  tabTextActive: { color: '#080D18' },
  cards: { gap: 10 },
  card: {
    width: 186,
    padding: 12,
    borderRadius: 14,
    backgroundColor: THEME.surface,
    borderWidth: 1,
    borderColor: THEME.border,
    gap: 6,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  specPill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: THEME.surfaceElevated,
  },
  specText: {
    color: THEME.textMuted,
    fontSize: 9,
    fontWeight: '800',
    fontFamily: THEME.monoFont,
  },
  cardTitle: { color: THEME.text, fontSize: 13, fontWeight: '800' },
  cardDesc: { color: THEME.textMuted, fontSize: 11, lineHeight: 15 },
  cardCtaRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 },
  cardCta: { color: THEME.primary, fontSize: 11, fontWeight: '800' },
});
