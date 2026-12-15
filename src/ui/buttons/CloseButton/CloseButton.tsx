import { CloseButtonProps } from "@/types/components/common/close-button";

import closeButtonIcon from "@/assets/icons/close-button.svg?url";

import "./CloseButton.scss";

const CloseButton = ({
  onClick,
  onMouseEnter,
  onMouseLeave,
  className = "",
  ariaLabel = "",
  title = "",
  height = 20,
  width = 20,
  children,
}: CloseButtonProps) => {
  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`close-button ${className}`}
      aria-label={ariaLabel}
      title={title}
      style={{ width, height }}
    >
      {children || (
        <img
          src={closeButtonIcon}
          width={width}
          height={height}
          alt="close-icon"
        />
      )}
    </button>
  );
};

export default CloseButton;
