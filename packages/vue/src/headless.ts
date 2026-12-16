/**
 * @file headless.ts
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility Publish Vue behavior primitives with native structure and no Axiom visual classes by default.
 */
import { defineComponent, h, mergeProps, type Component } from "vue";
import { AxiomRadio as StyledRadio, AxiomCheckbox as StyledCheckbox } from "./advanced.js";
import { AxiomMenu as StyledMenu } from "./overlays.js";
import { AxiomDialog as StyledDialog, AxiomInput as StyledInput, AxiomSelect as StyledSelect, AxiomSwitch as StyledSwitch, AxiomTextarea as StyledTextarea } from "./primitives.js";
import { AxiomTabs as StyledTabs } from "./tabs.js";
import { AxiomTooltip as StyledTooltip } from "./tooltip.js";

function headless(component: Component, name: string) {
  return defineComponent({
    name,
    inheritAttrs: false,
    setup(_, { attrs, slots }) {
      return () => h(component, mergeProps(attrs, { unstyled: true }), slots);
    },
  });
}

/** Native Vue controls with caller-owned markup but preserved events, state and accessibility. */
export const AxiomCheckbox = headless(StyledCheckbox, "AxiomHeadlessCheckbox");
export const AxiomRadio = headless(StyledRadio, "AxiomHeadlessRadio");
export const AxiomSwitch = headless(StyledSwitch, "AxiomHeadlessSwitch");
export const AxiomInput = headless(StyledInput, "AxiomHeadlessInput");
export const AxiomSelect = headless(StyledSelect, "AxiomHeadlessSelect");
export const AxiomTextarea = headless(StyledTextarea, "AxiomHeadlessTextarea");
export const AxiomDialog = headless(StyledDialog, "AxiomHeadlessDialog");
export const AxiomTooltip = headless(StyledTooltip, "AxiomHeadlessTooltip");
export const AxiomMenu = headless(StyledMenu, "AxiomHeadlessMenu");
export const AxiomTabs = headless(StyledTabs, "AxiomHeadlessTabs");
