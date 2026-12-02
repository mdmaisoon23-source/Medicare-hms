import * as React from "react";

interface SkeletonLoaderProps {
  height?: number;
  width?: number | string;
}

export function SkeletonLoader({ height = 16, width = "100%" }: SkeletonLoaderProps) {
  return (
    <div
      className="animate-pulse rounded-md bg-gray-200"
      style={{ height, width }}
    />
  );
}
