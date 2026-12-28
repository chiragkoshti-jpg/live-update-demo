import { useIsFocused } from 'expo-router';
import { useEffect, useRef } from 'react';

// Runs when the screen opens and each time the user comes back to it.
// (useFocusEffect can miss the first run after a second login, so the first run ignores focus.)
export function useLoadOnFocus(load: () => void) {
  const focused = useIsFocused();
  const opened = useRef(false);

  useEffect(() => {
    if (focused || !opened.current) load();
    opened.current = true;
  }, [focused, load]);
}
