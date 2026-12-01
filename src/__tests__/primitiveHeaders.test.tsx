import type { FlashListProps, FlashListRef } from '@shopify/flash-list';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import * as React from 'react';
import type { FlatListProps, ScrollViewProps, ViewProps } from 'react-native';
import { Button, Platform, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { installAnimationHarness, scrollEvent } from '../__fixtures__/animationHarness';
import { withStickyHeader } from '../primitiveComponents/withStickyHeader';
import { withStickyHeaderFlashList } from '../primitiveComponents/withStickyHeaderFlashList';

const styles = StyleSheet.create({
  content: { paddingTop: 8, paddingBottom: 12 },
  list: { paddingTop: 4 },
});
const layoutEvent = (height: number) => ({
  nativeEvent: { layout: { x: 0, y: 0, width: 300, height } },
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe.each(['core', 'FlashList'] as const)('%s header touch targeting', (variant) => {
  const Probe = React.forwardRef<FlashListRef<string>, FlashListProps<string>>((_props, _ref) => (
    <View testID="scroll-probe" />
  ));
  const Header =
    variant === 'core' ? withStickyHeader(Probe) : withStickyHeaderFlashList<string>(Probe);

  test('lets blank areas of a passive View pass through while preserving child actions and tabs', async () => {
    installAnimationHarness();
    const onPress = jest.fn();
    const onLayout = jest.fn();
    const headerStyle = { height: 980, backgroundColor: 'white' };

    await render(
      <Header
        data={[]}
        renderItem={() => null}
        renderHeader={() => (
          <View testID="header-root" style={headerStyle} onLayout={onLayout}>
            <Button title="Header action" onPress={onPress} />
          </View>
        )}
        renderTabs={() => <View testID="tabs-root" />}
      />
    );
    expect(screen.getByTestId('header-root').props).toMatchObject({
      pointerEvents: 'box-none',
      style: headerStyle,
      onLayout,
    });
    expect(screen.getByTestId('tabs-root').props.pointerEvents).toBeUndefined();
    await fireEvent.press(screen.getByText('Header action'));
    expect(onPress).toHaveBeenCalledTimes(1);
    await fireEvent(screen.getByTestId('header-root'), 'layout', layoutEvent(980));
    expect(onLayout).toHaveBeenCalledWith(layoutEvent(980));
  });

  test.each<ViewProps>([
    { pointerEvents: 'auto' },
    { pointerEvents: 'none' },
    { pointerEvents: 'box-only' },
    { pointerEvents: 'box-none' },
    { style: [{ height: 980 }, { pointerEvents: 'auto' }] },
    { onTouchStart: jest.fn() },
    { onStartShouldSetResponder: () => true },
    { onMoveShouldSetResponderCapture: () => true },
    { onResponderMove: jest.fn() },
    { onPointerDown: jest.fn() },
    { onFocus: jest.fn() },
    { focusable: true },
    { tabIndex: 0 },
    { accessible: true },
  ])('preserves explicit root interaction settings %p', async (rootProps) => {
    installAnimationHarness();
    await render(
      <Header
        data={[]}
        renderItem={() => null}
        renderHeader={() => <View testID="header-root" {...rootProps} />}
      />
    );
    expect(screen.getByTestId('header-root').props.pointerEvents).toBe(rootProps.pointerEvents);
    expect(screen.getByTestId('header-root').props).toMatchObject(rootProps);
  });

  test('preserves custom components, fragments, and null results', async () => {
    installAnimationHarness();
    const CustomHeader = (props: ViewProps) => <View testID="header-root" {...props} />;

    await render(
      <Header data={[]} renderItem={() => null} renderHeader={() => <CustomHeader />} />
    );
    expect(screen.getByTestId('header-root').props.pointerEvents).toBeUndefined();
    await screen.rerender(
      <Header
        data={[]}
        renderItem={() => null}
        renderHeader={() => (
          <>
            <View testID="fragment-root" />
          </>
        )}
      />
    );
    expect(screen.getByTestId('fragment-root').props.pointerEvents).toBeUndefined();
    await screen.rerender(<Header data={[]} renderItem={() => null} renderHeader={() => null} />);
    expect(screen.queryByTestId('fragment-root')).toBeNull();
    expect(screen.getByTestId('scroll-probe')).toBeOnTheScreen();
  });
});

const refreshOffsets = [
  ['android', undefined, 180],
  ['ios', undefined, 0],
  ['ios', 72, 72],
  ['ios', 0, 0],
] as const;

test.each(refreshOffsets)(
  '%s core forwards progressViewOffset=%s as %s and preserves explicit controls',
  async (platform, progressViewOffset, expectedOffset) => {
    jest.replaceProperty(Platform, 'OS', platform);
    installAnimationHarness();
    let captured: FlatListProps<string> = { data: [], renderItem: () => null };
    const Probe = React.forwardRef<View, FlatListProps<string>>((props, _ref) => {
      captured = props;

      return <View />;
    });
    const Header = withStickyHeader(Probe);
    const onRefresh = jest.fn();
    const props = {
      data: ['one'],
      renderItem: () => null,
      renderHeader: () => <Text>Header</Text>,
      renderTabs: () => <Text>Tabs</Text>,
      style: { paddingTop: 12 },
      progressViewOffset,
      onRefresh,
      refreshing: true,
    };

    await render(<Header {...props} refreshing={false} />);
    await fireEvent(screen.getByText('Header'), 'layout', layoutEvent(180));
    await fireEvent(screen.getByText('Tabs'), 'layout', layoutEvent(40));
    expect(captured.progressViewOffset).toBe(expectedOffset);
    expect(StyleSheet.flatten(captured.style)?.paddingTop).toBe(52);
    expect(StyleSheet.flatten(captured.contentContainerStyle)?.paddingTop).toBe(180);

    await screen.rerender(<Header {...props} />);
    expect(StyleSheet.flatten(captured.style)?.paddingTop).toBe(platform === 'ios' ? 0 : 52);
    expect(StyleSheet.flatten(captured.contentContainerStyle)?.paddingTop).toBe(
      platform === 'ios' ? 232 : 180
    );
    expect(captured.onRefresh).toBe(onRefresh);
    expect(captured.refreshing).toBe(true);
    const refreshControl = (
      <RefreshControl refreshing={false} onRefresh={onRefresh} progressViewOffset={24} />
    );
    const refreshControlProps = refreshControl.props;

    await screen.rerender(<Header {...props} refreshControl={refreshControl} />);
    expect(captured.refreshControl).toBe(refreshControl);
    expect(StyleSheet.flatten(captured.style)?.paddingTop).toBe(52);
    expect(StyleSheet.flatten(captured.contentContainerStyle)?.paddingTop).toBe(180);
    expect(captured.refreshControl?.props).toBe(refreshControlProps);
    expect(refreshControl.props).toMatchObject({
      refreshing: false,
      onRefresh,
      progressViewOffset: 24,
    });
  }
);

test.each(refreshOffsets)(
  '%s FlashList forwards progressViewOffset=%s as %s and preserves explicit controls',
  async (platform, progressViewOffset, expectedOffset) => {
    jest.replaceProperty(Platform, 'OS', platform);
    installAnimationHarness();
    let captured: FlashListProps<string> = { data: [], renderItem: () => null };
    const Probe = React.forwardRef<FlashListRef<string>, FlashListProps<string>>((props, _ref) => {
      captured = props;

      return <View />;
    });
    const Header = withStickyHeaderFlashList<string>(Probe);
    const onRefresh = jest.fn();
    const props = {
      data: ['one'],
      renderItem: () => null,
      renderHeader: () => <Text>Header</Text>,
      renderTabs: () => <Text>Tabs</Text>,
      progressViewOffset,
      onRefresh,
      refreshing: true,
    };

    await render(<Header {...props} refreshing={false} />);
    await fireEvent(screen.getByText('Header'), 'layout', layoutEvent(180));
    await fireEvent(screen.getByText('Tabs'), 'layout', layoutEvent(40));
    expect(captured.progressViewOffset).toBe(expectedOffset);
    expect(captured.contentContainerStyle).toMatchObject({ paddingTop: 180 });

    await screen.rerender(<Header {...props} />);
    expect(captured.contentContainerStyle).toMatchObject({
      paddingTop: platform === 'ios' ? 220 : 180,
    });
    expect(captured.onRefresh).toBe(onRefresh);
    expect(captured.refreshing).toBe(true);
    const refreshControl = (
      <RefreshControl refreshing={false} onRefresh={onRefresh} progressViewOffset={24} />
    );
    const refreshControlProps = refreshControl.props;

    await screen.rerender(<Header {...props} refreshControl={refreshControl} />);
    expect(captured.refreshControl).toBe(refreshControl);
    expect(captured.contentContainerStyle).toMatchObject({ paddingTop: 180 });
    expect(captured.refreshControl?.props).toBe(refreshControlProps);
    expect(refreshControl.props).toMatchObject({
      refreshing: false,
      onRefresh,
      progressViewOffset: 24,
    });
  }
);

test('function components preserve layout padding, callbacks, refresh offset, and imperative refs', async () => {
  const harness = installAnimationHarness();
  const handle = { scrollTo: jest.fn() };
  let captured: ScrollViewProps & { progressViewOffset?: number } = {};
  const Probe = React.forwardRef<typeof handle, ScrollViewProps>((props, ref) => {
    captured = props;
    React.useImperativeHandle(ref, () => handle, []);

    return <View testID="scroll-probe" />;
  });
  const Header = withStickyHeader(Probe);
  const ref = React.createRef<typeof handle>();
  const onHeaderLayout = jest.fn();
  const onTabsLayout = jest.fn();
  const onScroll = jest.fn();
  const onScrollBeginDrag = jest.fn();
  const onScrollEndDrag = jest.fn();
  const onMomentumScrollBegin = jest.fn();
  const onMomentumScrollEnd = jest.fn();

  await render(
    <Header
      ref={ref}
      contentContainerStyle={styles.content}
      style={styles.list}
      renderHeader={() => <Text>Header</Text>}
      renderTabs={() => <Text>Tabs</Text>}
      onHeaderLayout={onHeaderLayout}
      onTabsLayout={onTabsLayout}
      onScroll={onScroll}
      onScrollBeginDrag={onScrollBeginDrag}
      onScrollEndDrag={onScrollEndDrag}
      onMomentumScrollBegin={onMomentumScrollBegin}
      onMomentumScrollEnd={onMomentumScrollEnd}
    />
  );
  await fireEvent(screen.getByText('Header'), 'layout', layoutEvent(180));
  await fireEvent(screen.getByText('Tabs'), 'layout', layoutEvent(40));
  expect(StyleSheet.flatten(captured.contentContainerStyle)).toMatchObject({
    paddingTop: 188,
    paddingBottom: 52,
  });
  expect(StyleSheet.flatten(captured.style)).toMatchObject({ paddingTop: 44 });
  expect(captured.progressViewOffset).toBe(180);
  expect(onHeaderLayout).toHaveBeenCalledWith(layoutEvent(180));
  expect(onTabsLayout).toHaveBeenCalledWith(layoutEvent(40));
  expect(ref.current).toBe(handle);
  const event = scrollEvent(80);

  await act(() => {
    const callbacks = harness.scrollHandlers[0].current;

    callbacks.onScroll?.(event);
    callbacks.onBeginDrag?.(event);
    callbacks.onEndDrag?.(event);
    callbacks.onMomentumBegin?.(event);
    callbacks.onMomentumEnd?.(event);
  });
  for (const callback of [
    onScroll,
    onScrollBeginDrag,
    onScrollEndDrag,
    onMomentumScrollBegin,
    onMomentumScrollEnd,
  ]) {
    expect(callback).toHaveBeenCalledWith(event);
  }
});

test('FlashList keeps stable position-maintenance default and passes through an explicit override', async () => {
  const harness = installAnimationHarness();
  let captured: FlashListProps<string> = { data: [], renderItem: () => null };
  const handle = { scrollToOffset: jest.fn() } as unknown as FlashListRef<string>;
  const Probe = React.forwardRef<FlashListRef<string>, FlashListProps<string>>((props, ref) => {
    captured = props;
    React.useImperativeHandle(ref, () => handle, []);

    return <View />;
  });
  const Header = withStickyHeaderFlashList<string>(Probe);
  const ref = React.createRef<FlashListRef<string>>();
  const onHeaderLayout = jest.fn();
  const onScrollBeginDrag = jest.fn();

  await render(
    <Header
      ref={ref}
      data={['one']}
      renderItem={() => null}
      contentContainerStyle={styles.content}
      renderHeader={() => <Text>Flash header</Text>}
      renderTabs={() => <Text>Flash tabs</Text>}
      onHeaderLayout={onHeaderLayout}
      onScrollBeginDrag={onScrollBeginDrag}
    />
  );
  const defaultPosition = captured.maintainVisibleContentPosition;

  expect(defaultPosition).toEqual({ disabled: true });
  await fireEvent(screen.getByText('Flash header'), 'layout', layoutEvent(180));
  await fireEvent(screen.getByText('Flash tabs'), 'layout', layoutEvent(40));
  expect(captured.maintainVisibleContentPosition).toBe(defaultPosition);
  expect(StyleSheet.flatten(captured.contentContainerStyle)).toMatchObject({
    paddingTop: 188,
    paddingBottom: 52,
  });
  expect(captured.progressViewOffset).toBe(180);
  expect(onHeaderLayout).toHaveBeenCalledWith(layoutEvent(180));
  expect(ref.current).toBe(handle);
  await act(() => harness.scrollHandlers[0].current.onBeginDrag?.(scrollEvent(0)));
  expect(onScrollBeginDrag).toHaveBeenCalledTimes(1);
  const override = { disabled: false, autoscrollToTopThreshold: 0.2 };

  await screen.rerender(
    <Header data={['one']} renderItem={() => null} maintainVisibleContentPosition={override} />
  );
  expect(captured.maintainVisibleContentPosition).toBe(override);
});
