"use client";

import React from "react";

import { PaginationProps } from "@/types/components/ui/pagination";

import "./Pagination.scss";

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
}) => {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="pagination">
      {pages.map((page) => (
        <button
          key={page}
          className={`pagination__btn ${
            currentPage === page ? "pagination__btn--active" : ""
          }`}
          onClick={() => onPageChange(page)}
          aria-label={`Перейти на страницу ${page}`}
        >
          {page}
        </button>
      ))}
    </div>
  );
};
