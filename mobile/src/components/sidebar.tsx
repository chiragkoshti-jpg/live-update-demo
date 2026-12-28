import { DrawerContentScrollView, DrawerItem, DrawerItemList } from 'expo-router/drawer';
import type { DrawerContentComponentProps } from 'expo-router/drawer';
import { StyleSheet, Text, View } from 'react-native';

import { useAuth } from '../lib/auth';
import { Icon } from './icons';
import { colors } from './ui';
import { UpdatePanel } from './update-panel';

export function Sidebar(props: DrawerContentComponentProps) {
  const { user, logout } = useAuth();

  return (
    <DrawerContentScrollView {...props} contentContainerStyle={styles.content}>
      <View style={styles.top}>
        <Text style={styles.brand}>LLS Logistics</Text>
        {user ? (
          <>
            <Text style={styles.name}>{user.name}</Text>
            <Text style={styles.email}>{user.email}</Text>
          </>
        ) : null}
      </View>
      <DrawerItemList {...props} />
      <View style={styles.bottom}>
        <UpdatePanel />
        <DrawerItem
          label="Log out"
          inactiveTintColor={colors.danger}
          labelStyle={styles.item}
          icon={({ color }) => <Icon name="logout" color={color} />}
          onPress={logout}
        />
      </View>
    </DrawerContentScrollView>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1 },
  top: { gap: 2, paddingHorizontal: 12, paddingBottom: 16, marginBottom: 12, borderBottomWidth: 1, borderBottomColor: colors.border },
  brand: { fontSize: 22, fontWeight: '700', color: colors.primary, marginBottom: 8 },
  name: { fontSize: 16, fontWeight: '600', color: colors.text },
  email: { fontSize: 14, color: colors.muted },
  item: { fontSize: 16, fontWeight: '600' },
  bottom: { marginTop: 'auto', paddingTop: 24, gap: 8 },
});
