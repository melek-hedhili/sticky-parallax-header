import * as React from 'react';
import type { ViewProps } from 'react-native';
import { StyleSheet, View } from 'react-native';

export function resolveHeaderTouchTarget(header: React.ReactElement | null) {
  if (!React.isValidElement<ViewProps>(header) || header.type !== View) {
    return header;
  }

  const props = header.props;

  if (
    props.pointerEvents != null ||
    StyleSheet.flatten(props.style)?.pointerEvents != null ||
    props.focusable ||
    props.tabIndex === 0 ||
    props.accessible ||
    props.hasTVPreferredFocus ||
    Object.entries(props).some(
      ([name, value]) => name !== 'onLayout' && name.startsWith('on') && typeof value === 'function'
    )
  ) {
    return header;
  }

  // A passive foreground must not intercept drags intended for the sibling scroll host.
  return React.cloneElement(header, { pointerEvents: 'box-none' });
}
