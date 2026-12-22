import type { ComponentProps } from "react";

export function TextArea({ label, ...props }: ComponentProps<"textarea"> & { label: string }) {
  return <label className="field">{label}<textarea {...props} className="input" /></label>;
}
