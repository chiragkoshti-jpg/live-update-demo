import { Alert, Platform } from 'react-native';

export function confirmDelete(message: string, onConfirm: () => void) {
  // Alert does nothing in a browser.
  if (Platform.OS === 'web') {
    if (window.confirm(message)) onConfirm();
    return;
  }
  Alert.alert('Delete?', message, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: onConfirm },
  ]);
}
