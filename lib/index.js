// dsh-typography — 字体排印：字体分类 + 排版原则（纯 Node 知识库）。
import { defineTool } from "@deepseek-ai/dsh-tools";

const name = "字体排印";
const inject = ["tools"];

const TYPEFACES = [
  { id: "serif", name: "衬线体", en: "Serif", desc: "笔画末端有衬线，古典、正式、权威感，适合正文与印刷。", examples: ["宋体", "Times New Roman", "Georgia"] },
  { id: "sans-serif", name: "无衬线体", en: "Sans-Serif", desc: "无衬线，现代、干净、中性，屏幕阅读首选，适合 UI 与标题。", examples: ["黑体", "Helvetica", "PingFang SC"] },
  { id: "slab", name: "粗衬线体", en: "Slab Serif", desc: "衬线粗重方正，稳健有力，适合标题、品牌与海报。", examples: ["Rockwell", "Clarendon", "思源宋体特粗"] },
  { id: "script", name: "手写体", en: "Script", desc: "模拟手写/书法，优雅个性化，仅用于点缀，不宜大段正文。", examples: ["Brush Script", "行楷", "Kaiti"] },
  { id: "monospace", name: "等宽体", en: "Monospace", desc: "每字符等宽，代码、表格对齐、数据展示。", examples: ["Consolas", "Menlo", "JetBrains Mono"] },
  { id: "display", name: "展示体", en: "Display", desc: "装饰性强、字形夸张，用于大标题与海报，字号大才出效果。", examples: ["Impact", "Comic Sans", "黑体特粗"] },
];

const PRINCIPLES = [
  { id: "hierarchy", name: "层级", en: "Hierarchy", desc: "通过字号、字重、颜色区分主次，引导阅读顺序（标题 > 小标题 > 正文）。" },
  { id: "contrast", name: "对比", en: "Contrast", desc: "标题与正文拉开对比（大小/粗细），避免层次模糊。" },
  { id: "alignment", name: "对齐", en: "Alignment", desc: "统一对齐方式（左对齐最常用），避免混用导致杂乱。" },
  { id: "spacing", name: "字距与行距", en: "Letter/Line Spacing", desc: "行高约字号的 1.4-1.6 倍；标题可收紧字距，小字号需增大字距。" },
  { id: "line-length", name: "行长", en: "Line Length", desc: "正文每行约 45-75 个字符，过长难换行、过短易疲劳。" },
  { id: "limit", name: "限制字体数量", en: "Limit Typefaces", desc: "一个设计最多 2-3 种字体，用同一字族的字重变化制造层次。" },
];

async function apply(ctx, _config) {
  ctx.tools.register(defineTool({
    name: "list_typefaces",
    description: "列出字体分类（衬线/无衬线/粗衬线/手写/等宽/展示），含中文名、英文、用途与示例字体。",
    parameters: {},
    output: {
      schema: {
        type: "object", additionalProperties: false,
        properties: {
          count: { type: "integer", required: true },
          typefaces: { type: "array", required: true, items: { type: "object", additionalProperties: false, properties: { id: { type: "string", required: true }, name: { type: "string", required: true }, en: { type: "string", required: true }, desc: { type: "string", required: true } } } },
        },
      },
      render: (_a, v) => [{ type: "text", text: v.typefaces.map((t) => `- ${t.name}（${t.en}）：${t.desc}`).join("\n") }],
    },
    execute: async () => ({ count: TYPEFACES.length, typefaces: TYPEFACES.map(({ id, name, en, desc }) => ({ id, name, en, desc })) }),
  }));

  ctx.tools.register(defineTool({
    name: "get_typeface",
    description: "查询某字体分类的说明与示例字体。`id` 传分类 id（如 serif、sans-serif、monospace）。",
    parameters: { id: { type: "string", required: true, description: "字体分类 id。" } },
    output: {
      schema: {
        type: "object", additionalProperties: false,
        properties: { name: { type: "string", required: true }, en: { type: "string", required: true }, desc: { type: "string", required: true }, examples: { type: "array", required: true, items: { type: "string" } } },
      },
      render: (_a, v) => [{ type: "text", text: `【${v.name}】${v.en}\n${v.desc}\n示例字体：${v.examples.join("、")}` }],
    },
    execute: async (args) => {
      const t = TYPEFACES.find((x) => x.id === args.id || x.name.includes(args.id) || x.en.toLowerCase().includes(String(args.id).toLowerCase()));
      if (!t) throw new Error(`未找到字体分类：${args.id}`);
      return { name: t.name, en: t.en, desc: t.desc, examples: t.examples };
    },
  }));

  ctx.tools.register(defineTool({
    name: "typography_principles",
    description: "返回字体排印核心原则（层级、对比、对齐、字距行距、行长、限制字体数量）。",
    parameters: {},
    output: {
      schema: {
        type: "object", additionalProperties: false,
        properties: { principles: { type: "array", required: true, items: { type: "object", additionalProperties: false, properties: { id: { type: "string", required: true }, name: { type: "string", required: true }, en: { type: "string", required: true }, desc: { type: "string", required: true } } } } },
      },
      render: (_a, v) => [{ type: "text", text: v.principles.map((p) => `- ${p.name}（${p.en}）：${p.desc}`).join("\n") }],
    },
    execute: async () => ({ principles: PRINCIPLES.map((p) => ({ ...p })) }),
  }));
}

export { apply, inject, name };
