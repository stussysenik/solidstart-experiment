import type { Component } from "solid-js";
import type { UIEntity, EntityType } from "../ai/types";
import { Metric } from "./Metric";
import { StatGrid } from "./StatGrid";
import { FormNode } from "./FormNode";
import { Chart } from "./Chart";
import { LogView } from "./LogView";
import { DataTable } from "./DataTable";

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
