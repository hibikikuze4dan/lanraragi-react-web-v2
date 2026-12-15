import clsx from "clsx";
import { useCallback, useRef, useState } from "react";
import { ImageButton } from "../image-button";
import { COMPONENT_IDS, IMAGES_PER_BUNDLE } from "../../../../constants";
import { Virtuoso } from "react-virtuoso";
import { Grid2, Typography, useMediaQuery } from "@mui/material";
import EndOfArchiveActionButtons from "../../../end-of-archive-action-buttons";
import useCurrentArchive from "../../../../hooks/useCurrentArchive";
import useArchivePages from "../../../../hooks/useArchivePages";
import { useImageObserverRef } from "../../../../hooks/useImageObserverRef";

export const ScrollImage = ({ archiveId, lastImage, url, getPageLink }) => {
  const [loaded, setLoaded] = useState(false);

  const handleOnImageLoad = () => setLoaded(true);
  return (
    <ImageButton
      archiveId={archiveId}
      lastImage={lastImage}
      getPageLink={getPageLink}
      gridWrapperClassname={clsx(loaded && "min-h-[400] pb-4")}
      onImageLoad={handleOnImageLoad}
      imageUrl={url}
      isScrollImages
    />
  );
};

export const ScrollImagesV2 = ({ urls }) => {
  const isSvp = useMediaQuery((theme) => theme.breakpoints.down("sm"));
  const { archive, currentArchiveId: archiveId } = useCurrentArchive();
  const { archivePagesAsLinks, getPageLink } = useArchivePages();
  const archivePageCount = archive?.pagecount;
  const numOfImages = archivePagesAsLinks?.length ?? 0;
  const hasImages = !!numOfImages;
  const { imagesToDisplay, setIntersectingImageRef } = useImageObserverRef(
    numOfImages ?? 0,
  );
  const archiveImagesToDisplay = archivePagesAsLinks.slice(0, imagesToDisplay);
  const virtuosoRef = useRef(null);
  const [page, setPage] = useState(1);
  const pageCount = Math.ceil(archivePagesAsLinks.length / IMAGES_PER_BUNDLE);

  const jumpToPage = (p) => {
    setPage(p);
    virtuosoRef.current?.scrollToIndex({
      index: (p - 1) * IMAGES_PER_BUNDLE,
      align: "start",
    });
  };

  // Keep the select in sync as the user scrolls
  const handleRangeChanged = useCallback(({ startIndex }) => {
    setPage(Math.floor(startIndex / IMAGES_PER_BUNDLE) + 1);
  }, []);

  const Footer = () => {
    return (
      <>
        <Grid2 className={clsx(isSvp && "px-2")} size={12}>
          <EndOfArchiveActionButtons />
        </Grid2>
        {hasImages && (
          <Typography
            className={clsx(
              "fixed bg-[rgba(0,0,0,0.5)] backdrop-filter-[blur(4px)] rounded-full text-xs text-white tabular-nums whitespace-nowrap opactiy-[0.65] hover:opacity-[1] opacity-ease-in select-none px-1",
              isSvp && "bottom-14 right-4 back",
              !isSvp && "bottom-6 right-8",
            )}
            id={COMPONENT_IDS.LOADED_IMAGES_WIDGET}
          >
            {archiveImagesToDisplay?.length ?? ""} /{" "}
            {archivePagesAsLinks?.length ?? ""}
          </Typography>
        )}
        <Grid2 size={12} id="images-end" />
      </>
    );
  };

  return (
    <>
      {/* <select value={page} onChange={(e) => jumpToPage(Number(e.target.value))}>
        {Array.from({ length: pageCount }, (_, i) => (
          <option key={i + 1} value={i + 1}>
            Page {i + 1}
          </option>
        ))}
      </select>
 */}
      <Virtuoso
        ref={virtuosoRef}
        style={{ width: "100%" }}
        data={archivePagesAsLinks}
        defaultItemHeight={400}
        increaseViewportBy={{ top: 600, bottom: 1200 }}
        rangeChanged={handleRangeChanged}
        itemContent={(index, url) => (
          <ScrollImage
            archiveId={archiveId}
            lastImage={index === (archivePagesAsLinks?.length ?? 0) - 1}
            getPageLink={getPageLink}
            url={url}
          />
        )}
        components={{ Footer }}
      />
    </>
  );
};
