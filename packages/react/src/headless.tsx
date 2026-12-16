/**
 * @file headless.tsx
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility Publish behavior-preserving native React controls without Axiom visual classes by default.
 */
import { forwardRef, type ComponentProps } from "react";
import { Dialog as StyledDialog, Menu as StyledMenu, Tooltip as StyledTooltip } from "./feedback.js";
import { Checkbox as StyledCheckbox, Input as StyledInput, Radio as StyledRadio, Select as StyledSelect, Switch as StyledSwitch, Textarea as StyledTextarea } from "./forms.js";
import { Tabs as StyledTabs } from "./tabs.js";

type CheckboxProps = Omit<ComponentProps<typeof StyledCheckbox>, "unstyled">;
type RadioProps = Omit<ComponentProps<typeof StyledRadio>, "unstyled">;
type SwitchProps = Omit<ComponentProps<typeof StyledSwitch>, "unstyled">;

/** Native checkbox with the label-and-input structure retained and no Axiom class names. */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(props, ref) {
  return <StyledCheckbox ref={ref} unstyled {...props} />;
});

/** Native radio with the same group and label semantics as the styled entry. */
export const Radio = forwardRef<HTMLInputElement, RadioProps>(function Radio(props, ref) {
  return <StyledRadio ref={ref} unstyled {...props} />;
});

/** Native switch role with caller-owned track and label markup. */
export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch(props, ref) {
  return <StyledSwitch ref={ref} unstyled {...props} />;
});

/** Native input, select and textarea without wrapper classes unless callers add their own. */
export const Input = forwardRef<HTMLInputElement, Omit<ComponentProps<typeof StyledInput>, "unstyled">>(function Input(props, ref) {
  return <StyledInput ref={ref} unstyled {...props} />;
});
export const Select = forwardRef<HTMLSelectElement, Omit<ComponentProps<typeof StyledSelect>, "unstyled">>(function Select(props, ref) {
  return <StyledSelect ref={ref} unstyled {...props} />;
});
export const Textarea = forwardRef<HTMLTextAreaElement, Omit<ComponentProps<typeof StyledTextarea>, "unstyled">>(function Textarea(props, ref) {
  return <StyledTextarea ref={ref} unstyled {...props} />;
});

/** Behavior-bearing overlays and tabs; callers own every visual class and style. */
export function Dialog(props: Omit<ComponentProps<typeof StyledDialog>, "unstyled">) {
  return <StyledDialog unstyled {...props} />;
}
export function Tooltip(props: Omit<ComponentProps<typeof StyledTooltip>, "unstyled">) {
  return <StyledTooltip unstyled {...props} />;
}
export function Menu(props: Omit<ComponentProps<typeof StyledMenu>, "unstyled">) {
  return <StyledMenu unstyled {...props} />;
}
export function Tabs(props: Omit<ComponentProps<typeof StyledTabs>, "unstyled">) {
  return <StyledTabs unstyled {...props} />;
}
