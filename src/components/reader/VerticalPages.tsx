import React, { forwardRef, useCallback, useRef } from 'react';
import { FlatList, View, useWindowDimensions, ViewToken } from 'react-native';
import { ZoomablePage } from '@components/reader/ZoomablePage';
import type { ReaderPage } from '@app-types/reader';
import type { ArticleBlock } from '@app-types/epaper';

interface Props {
  pages: ReaderPage[];
  current: number;
  zoomed: boolean;
  onCurrentChange: (index: number) => void;
  onZoomChange: (zoomed: boolean) => void;
  onTap: () => void;
  onBlockPress: (block: ArticleBlock) => void;
  showBoxes: boolean;
  canvasWidth?: number;
  canvasHeight?: number;
}

/** Vertical, page-snapping reader. Mirrors the pager but scrolls top-to-bottom. */
export const VerticalPages = forwardRef<FlatList, Props>(
  ({ pages, current, zoomed, onCurrentChange, onZoomChange, onTap, onBlockPress, showBoxes, canvasWidth, canvasHeight }, ref) => {
    const { width, height } = useWindowDimensions();

    // Keep the latest callback without re-creating the viewability handler.
    const onCurrentRef = useRef(onCurrentChange);
    onCurrentRef.current = onCurrentChange;

    const onViewableItemsChanged = useRef(
      ({ viewableItems }: { viewableItems: ViewToken[] }) => {
        const first = viewableItems[0];
        if (first?.index != null) onCurrentRef.current(first.index);
      },
    ).current;

    const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 60 }).current;

    const getItemLayout = useCallback(
      (_: unknown, index: number) => ({
        length: height,
        offset: height * index,
        index,
      }),
      [height],
    );

    return (
      <FlatList
        ref={ref}
        data={pages}
        keyExtractor={p => `vpage-${p.page_number}`}
        pagingEnabled
        scrollEnabled={!zoomed}
        showsVerticalScrollIndicator={false}
        initialScrollIndex={current}
        getItemLayout={getItemLayout}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        renderItem={({ item, index }) => (
          <View style={{ width, height }} collapsable={false}>
            <ZoomablePage
              uri={item.uri}
              active={index === current}
              panEnabled={zoomed && index === current}
              onZoomChange={onZoomChange}
              onTap={onTap}
              blocks={item.blocks}
              onBlockPress={onBlockPress}
              showBoxes={showBoxes}
              canvasWidth={canvasWidth}
              canvasHeight={canvasHeight}
            />
          </View>
        )}
      />
    );
  },
);

VerticalPages.displayName = 'VerticalPages';
