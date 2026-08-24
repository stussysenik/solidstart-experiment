import type { Component } from "solid-js";
import type { EntityType, UIEntity } from "../ai/types";
import { Chart } from "./Chart";
import { DataTable } from "./DataTable";
import { FormNode } from "./FormNode";
import { LogView } from "./LogView";
import { Metric } from "./Metric";
import { StatGrid } from "./StatGrid";

export type NodeRenderer = Component<{ node: UIEntity }>;

/** Pure data→component mapping. The canvas is a function of this registry + the entity map. */
export const REGISTRY: Record<EntityType, NodeRenderer> = {
  metric: Metric,
  statgrid: StatGrid,
  form: FormNode,
  chart: Chart,
  log: LogView,
  datatable: DataTable,
};
