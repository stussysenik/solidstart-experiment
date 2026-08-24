import { z } from "zod";

/**
 * Strict contract for AI-spawned UI nodes.
 * The LLM streams an array of these; the canvas renders them by `type`.
 * Data-oriented: the component tree is pure data, render is a pure function of it.
 */

export const MetricData = z.object({
  value: z.number(),
  unit: z.string().default(""),
  trend: z.string().optional(),
  label: z.string().optional(),
});

export const FormData = z.object({
  fields: z.array(
    z.object({
      name: z.string(),
      label: z.string(),
      type: z.enum(["text", "number", "email"]).default("text"),
    }),
  ),
  buttonLabel: z.string().default("Submit"),
});

export const ChartSeries = z.object({
  name: z.string(),
  points: z.array(z.number()),
});

export const ChartData = z.object({
  chartType: z.enum(["bar", "line"]).default("bar"),
  labels: z.array(z.string()),
  series: z.array(ChartSeries),
  yLabel: z.string().optional(),
});

export const LogData = z.object({
  entries: z.array(z.object({ level: z.enum(["info", "warn", "error", "success"]), message: z.string() })),
});

export const TableColumn = z.object({ key: z.string(), label: z.string() });
export const DataTableData = z.object({
  columns: z.array(TableColumn),
  rows: z.array(z.record(z.string(), z.union([z.string(), z.number()]))),
});

export const StatGridData = z.object({
  stats: z.array(
    z.object({ label: z.string(), value: z.union([z.string(), z.number()]), delta: z.string().optional() }),
  ),
});

export const NodeData = z.union([MetricData, FormData, ChartData, LogData, DataTableData, StatGridData]);

export const UIEntitySchema = z.object({
  id: z.string(),
  type: z.enum(["metric", "form", "chart", "log", "datatable", "statgrid"]),
  title: z.string(),
  data: NodeData,
});

export const SpawnResponseSchema = z.object({
  intent: z.string().describe("One-line summary of what was understood"),
  nodes: z.array(UIEntitySchema),
});

export type UIEntity = z.infer<typeof UIEntitySchema>;
export type SpawnResponse = z.infer<typeof SpawnResponseSchema>;
export type EntityType = UIEntity["type"];
