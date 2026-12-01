---
sidebar_position: 2
---

# Pull to refresh

`FlatList`, `SectionList` and FlashList headers inherit the list's `onRefresh`
and `refreshing` props. A `ScrollView` header instead takes an explicit
`refreshControl` element. Do not pass list-only refresh props to
`StickyHeaderScrollView`.

```tsx
import { useCallback, useState } from 'react';
import { Platform, RefreshControl, Text } from 'react-native';
import { StickyHeaderScrollView } from '@mhedhili/react-native-sticky-parallax-header';

export function RefreshableHeader() {
  const [refreshing, setRefreshing] = useState(false);
  const [updatedAt, setUpdatedAt] = useState(() => new Date().toLocaleTimeString());
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await new Promise<void>((resolve) => setTimeout(resolve, 500));
      setUpdatedAt(new Date().toLocaleTimeString());
    } finally {
      setRefreshing(false);
    }
  }, []);

  return (
    <StickyHeaderScrollView
      containerStyle={{ flex: 1 }}
      renderHeader={() => <Text style={{ height: 200, padding: 24 }}>Updates</Text>}
      refreshControl={
        Platform.OS === 'web' ? undefined : (
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        )
      }>
      <Text style={{ minHeight: 1000, padding: 24 }}>Updated at {updatedAt}</Text>
    </StickyHeaderScrollView>
  );
}
```

The sample delays briefly to demonstrate the refreshing state. Replace that
asynchronous operation with your application's data reload.

## Indicator offset

On iOS, while the native control is refreshing, the header and tabs follow the
native scroll offset to leave the spinner visible. During refresh, the space
reserved for tabs moves into the scroll content so the viewport can show the
spinner above the header. List-generated refresh controls default to
`progressViewOffset={0}` on iOS and the measured collapsing header height on
Android. Explicit list offsets take precedence.

A custom `RefreshControl` owns its own offset and styling. Start with offset `0`
on iOS. A larger offset can place the spinner behind an opaque overlay because
`zIndex` on the control applies inside the scroll view. Verify any custom offset
on the devices you support.

## Web

Native pull-to-refresh is not part of the web compatibility contract. Omit
`refreshControl` on web; for list components, omit `onRefresh` there as well.
The legacy web implementation could duplicate list padding. Use a separate
refresh button for a web-specific interaction.
