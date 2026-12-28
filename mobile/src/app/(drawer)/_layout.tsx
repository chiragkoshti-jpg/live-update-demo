import { Drawer } from 'expo-router/drawer';
import { useNavigation } from 'expo-router';
import type { DrawerNavigationProp } from 'expo-router/drawer';
import { Pressable, StyleSheet, View } from 'react-native';
import type { ColorValue } from 'react-native';

import { Icon } from '../../components/icons';
import type { IconName } from '../../components/icons';
import { Sidebar } from '../../components/sidebar';
import { colors } from '../../components/ui';
import { useUpdateReady } from '../../components/update-panel';

function MenuButton() {
  const navigation = useNavigation<DrawerNavigationProp<Record<string, undefined>>>();
  const updateReady = useUpdateReady();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={updateReady ? 'Open menu, update available' : 'Open menu'}
      onPress={() => navigation.openDrawer()}
      style={styles.menu}>
      <Icon name="menu" color={colors.text} />
      {updateReady ? <View style={styles.dot} /> : null}
    </Pressable>
  );
}

function screen(title: string, icon: IconName) {
  return { title, drawerIcon: ({ color }: { color: ColorValue }) => <Icon name={icon} color={color} /> };
}

export default function DrawerLayout() {
  return (
    <Drawer
      drawerContent={(props) => <Sidebar {...props} />}
      screenOptions={{
        headerLeft: () => <MenuButton />,
        headerTitleAlign: 'left',
        drawerActiveTintColor: colors.primary,
        drawerActiveBackgroundColor: '#DBEAFE',
        drawerInactiveTintColor: colors.text,
        drawerLabelStyle: { fontSize: 16, fontWeight: '600' },
      }}>
      <Drawer.Screen name="index" options={screen('Dashboard', 'home')} />
      <Drawer.Screen name="inspections" options={screen('Site inspections', 'clipboard')} />
      <Drawer.Screen name="profile" options={screen('Edit profile', 'person')} />
    </Drawer>
  );
}

const styles = StyleSheet.create({
  menu: { width: 48, height: 48, marginLeft: 4, alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', top: 10, right: 8, width: 10, height: 10, borderRadius: 5, backgroundColor: colors.danger },
});
