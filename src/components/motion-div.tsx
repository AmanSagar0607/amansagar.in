"use client";

import React from "react";
import { motion, type HTMLMotionProps } from "motion/react";

type MotionDivProps = HTMLMotionProps<"div"> & {
    children: React.ReactNode;
  };

export const MotionDiv: React.FC<MotionDivProps> = ({
  children,
  ...props
}) => {
  return <motion.div {...props}>{children}</motion.div>;
};
