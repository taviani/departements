import React from 'react';
import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { styles } from '../styles/AppStyles';

const MENU_ITEMS = [
  { id: 'journey', label: 'Mon parcours', icon: 'map-outline' },
  { id: 'notifications', label: 'Notifications', icon: 'notifications-outline' },
  { id: 'help', label: 'Aide', icon: 'help-circle-outline' },
  { id: 'legal', label: 'Informations légales', icon: 'document-text' },
];

export default function AppMenu({
  visible,
  onClose,
  onJourney,
  onNotifications,
  onHelp,
  onLegal,
}) {
  const handlers = {
    journey: onJourney,
    notifications: onNotifications,
    help: onHelp,
    legal: onLegal,
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.menuOverlayRoot}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityLabel="Fermer le menu"
        />
        <View style={styles.menuPanel}>
          {MENU_ITEMS.map((item, index) => (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.menuItem,
                index === MENU_ITEMS.length - 1 && styles.menuItemLast,
              ]}
              onPress={() => {
                handlers[item.id]?.();
                onClose();
              }}
              accessibilityLabel={item.label}
            >
              <Ionicons name={item.icon} size={22} color="#2196F3" />
              <Text style={styles.menuItemLabel}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </Modal>
  );
}
