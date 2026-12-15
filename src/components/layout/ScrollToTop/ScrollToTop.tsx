"use client";

import { useEffect, useState } from "react";

import { useTranslate } from "@/hooks/app/useTranslate";

import { smoothScrollTo } from "@/utils/common/smoothScrollTo";

import scrollToTop from "@/assets/icons/scroll-to-top.svg?url";

import "./ScrollToTop.scss";

const SCROLL_THRESHOLD_PX = 1000;
const SCROLL_DURATION_MS = 800;

export default function ScrollToTop() {
  const { t } = useTranslate();
  const [visible, setVisible] = useState(false);

  const { scrollToTopTr } = t.buttons;

  const handleClick = () => {
    smoothScrollTo({ targetY: 0, duration: SCROLL_DURATION_MS });
  };

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > SCROLL_THRESHOLD_PX);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      type="button"
      className={`scroll-to-top ${visible ? "scroll-to-top--visible" : ""}`}
      onClick={handleClick}
      aria-label={scrollToTopTr}
      title={scrollToTopTr}
    >
      <img src={scrollToTop} alt="" width={40} height={30} />
    </button>
  );
}
