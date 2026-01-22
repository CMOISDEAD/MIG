import type { TrackReferenceOrPlaceholder } from '@livekit/components-core';

/**
 * The `usePinnedTracks` hook returns a array of the pinned tracks of the current room.
 * @remarks
 * To function properly, this hook must be called within a `LayoutContext`.
 * @example
 * ```tsx
 * const pinnedTracks = usePinnedTracks();
 * ```
 * @public
 */
function usePinnedTracks(
  layoutContext?: LayoutContextType,
): TrackReferenceOrPlaceholder[] {
  layoutContext = useEnsureLayoutContext(layoutContext);
  return useMemo(() => {
    if (
      layoutContext?.pin.state !== undefined &&
      layoutContext.pin.state.length >= 1
    ) {
      return layoutContext.pin.state;
    }
    return [];
  }, [layoutContext.pin.state]);
}
