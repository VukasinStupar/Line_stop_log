"use client";

import { Fragment, useLayoutEffect, useState, type ReactNode } from "react";

type ResetOnLeaveProps = {
  children: ReactNode;
};

export function ResetOnLeave({ children }: ResetOnLeaveProps) {
  const [visitKey, setVisitKey] = useState(0);

  useLayoutEffect(() => {
    return () => setVisitKey((previousVisitKey) => previousVisitKey + 1);
  }, []);

  return <Fragment key={visitKey}>{children}</Fragment>;
}
