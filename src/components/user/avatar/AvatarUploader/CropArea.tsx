"use client";

import { useEffect, useState } from "react";

import Cropper from "react-easy-crop";

import { useTranslate } from "@/hooks/app/useTranslate";

import type { CropAreaProps } from "@/types/components/user/crop-area";

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.1;

const CropArea = ({
  imageSrc,
  crop,
  zoom,
  onCropChange,
  onZoomChange,
  onCropComplete,
  onSave,
  onChangeImage,
  onZoomAdjust,
  isUploading = false,
}: CropAreaProps) => {
  const [localZoom, setLocalZoom] = useState(zoom);

  const { t } = useTranslate();
  const { save, changeTr } = t.buttons;

  const handleZoomChange = (value: number) => {
    setLocalZoom(value);
    onZoomChange(value);
  };

  const handleZoomButton = (delta: number) => {
    const clampedZoom = Math.min(
      MAX_ZOOM,
      Math.max(MIN_ZOOM, localZoom + delta),
    );
    handleZoomChange(clampedZoom);
    onZoomAdjust?.(clampedZoom);
  };

  // Сбрасываем позицию кропа и масштаб при выборе нового изображения
  useEffect(() => {
    onCropChange({ x: 0, y: 0 });
    onZoomChange(MIN_ZOOM);
    setLocalZoom(MIN_ZOOM);
  }, [imageSrc, onCropChange, onZoomChange]);

  return (
    <>
      <div className="crop-container">
        <Cropper
          image={imageSrc}
          crop={crop}
          zoom={localZoom}
          aspect={1}
          cropShape="round"
          onCropChange={onCropChange}
          onZoomChange={handleZoomChange}
          onCropComplete={onCropComplete}
        />
      </div>

      <div className="controls">
        <div className="controls__zoom">
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleZoomButton(-ZOOM_STEP);
            }}
            className="controls__zoom-button"
          >
            -
          </button>
          <input
            type="range"
            min={MIN_ZOOM}
            max={MAX_ZOOM}
            step={ZOOM_STEP}
            value={localZoom}
            onChange={(e) => handleZoomChange(Number(e.target.value))}
            className="controls__zoom-slider"
          />
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleZoomButton(ZOOM_STEP);
            }}
            className="controls__zoom-button"
          >
            +
          </button>
        </div>

        <div className="controls__actions">
          <button
            type="button"
            className="controls__button controls__button--secondary"
            onClick={onChangeImage}
            disabled={isUploading}
          >
            {changeTr}
          </button>
          <button
            type="button"
            className="controls__button controls__button--primary"
            onClick={onSave}
            disabled={isUploading}
          >
            {save}
          </button>
        </div>
      </div>
    </>
  );
};

export default CropArea;
