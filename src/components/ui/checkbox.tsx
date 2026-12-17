"use client";

import type * as React from "react";
import { useState } from "react";

import { Checkbox as LiquiCheckbox } from "@/components/liqui/checkbox";

function Checkbox({
  checked,
  defaultChecked,
  onCheckedChange,
  value,
  ...props
}: Omit<React.ComponentProps<typeof LiquiCheckbox>, "checked" | "defaultChecked" | "onCheckedChange"> & { checked?: boolean | "indeterminate"; defaultChecked?: boolean | "indeterminate"; onCheckedChange?: (value: boolean | "indeterminate") => void }) {
  const [localChecked, setLocalChecked] = useState<boolean | "indeterminate">(defaultChecked ?? false);
  const current = checked ?? localChecked;
  return <LiquiCheckbox
    {...props}
    data-slot="checkbox"
    value={value === undefined ? undefined : String(value)}
    checked={current === true}
    indeterminate={current === "indeterminate"}
    onCheckedChange={value => { setLocalChecked(value); onCheckedChange?.(value); }}
  />;
}

export { Checkbox };
