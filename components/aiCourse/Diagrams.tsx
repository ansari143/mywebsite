// Explanatory diagrams for the AI Skills course, drawn as inline SVG so they stay sharp,
// light and readable at any size. Each takes the caption as its accessible label.
import type { DiagramId } from "@/data/aiCourse/types";

const font = "var(--font-body), 'Segoe UI', Arial, sans-serif";
const ink = "#0f172a";
const muted = "#475569";

function Svg({ label, viewBox, children }: { label: string; viewBox: string; children: React.ReactNode }) {
  return (
    <svg viewBox={viewBox} role="img" aria-label={label} className="h-auto w-full" style={{ fontFamily: font }}>
      {children}
    </svg>
  );
}

function Box({ x, y, w, h, fill, stroke, label, sub, color = ink }: { x: number; y: number; w: number; h: number; fill: string; stroke: string; label: string; sub?: string; color?: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={14} fill={fill} stroke={stroke} strokeWidth={2} />
      <text x={x + w / 2} y={y + (sub ? h / 2 - 4 : h / 2 + 6)} textAnchor="middle" fontSize={17} fontWeight={700} fill={color}>
        {label}
      </text>
      {sub && (
        <text x={x + w / 2} y={y + h / 2 + 18} textAnchor="middle" fontSize={13} fill={muted}>
          {sub}
        </text>
      )}
    </g>
  );
}

function Arrow({ x1, y1, x2, y2, label }: { x1: number; y1: number; x2: number; y2: number; label?: string }) {
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={muted} strokeWidth={2.5} markerEnd="url(#arrow)" />
      {label && (
        <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 - 8} textAnchor="middle" fontSize={13} fill={muted}>
          {label}
        </text>
      )}
    </g>
  );
}

const ArrowDef = () => (
  <defs>
    <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill={muted} />
    </marker>
  </defs>
);

export default function Diagram({ id, label }: { id: DiagramId; label: string }) {
  switch (id) {
    case "ai-family":
      return (
        <Svg label={label} viewBox="0 0 640 360">
          <ellipse cx={320} cy={185} rx={300} ry={165} fill="#eff6ff" stroke="#93c5fd" strokeWidth={2} />
          <ellipse cx={320} cy={210} rx={230} ry={125} fill="#ede9fe" stroke="#c4b5fd" strokeWidth={2} />
          <ellipse cx={320} cy={235} rx={160} ry={85} fill="#fce7f3" stroke="#f9a8d4" strokeWidth={2} />
          <ellipse cx={320} cy={258} rx={95} ry={48} fill="#fef3c7" stroke="#fcd34d" strokeWidth={2} />
          <text x={320} y={50} textAnchor="middle" fontSize={19} fontWeight={700} fill="#1d4ed8">Artificial intelligence</text>
          <text x={320} y={110} textAnchor="middle" fontSize={18} fontWeight={700} fill="#6d28d9">Machine learning</text>
          <text x={320} y={178} textAnchor="middle" fontSize={17} fontWeight={700} fill="#be185d">Deep learning</text>
          <text x={320} y={254} textAnchor="middle" fontSize={16} fontWeight={700} fill="#92400e">Generative AI</text>
          <text x={320} y={274} textAnchor="middle" fontSize={12} fill={muted}>ChatGPT, Claude, Gemini</text>
        </Svg>
      );
    case "rules-vs-learning":
      return (
        <Svg label={label} viewBox="0 0 640 300">
          <ArrowDef />
          <text x={20} y={34} fontSize={16} fontWeight={700} fill={ink}>Traditional programming</text>
          <Box x={20} y={50} w={120} h={60} fill="#f1f5f9" stroke="#cbd5e1" label="Rules" sub="written by people" />
          <Box x={20} y={120} w={120} h={50} fill="#f1f5f9" stroke="#cbd5e1" label="Data" />
          <Arrow x1={150} y1={110} x2={230} y2={110} />
          <Box x={240} y={80} w={120} h={60} fill="#dbeafe" stroke="#93c5fd" label="Program" />
          <Arrow x1={370} y1={110} x2={450} y2={110} />
          <Box x={460} y={80} w={150} h={60} fill="#dcfce7" stroke="#86efac" label="Answers" />
          <text x={20} y={210} fontSize={16} fontWeight={700} fill={ink}>Machine learning</text>
          <Box x={20} y={222} w={120} h={30} fill="#f1f5f9" stroke="#cbd5e1" label="Data" />
          <Box x={20} y={258} w={120} h={34} fill="#f1f5f9" stroke="#cbd5e1" label="Answers" />
          <Arrow x1={150} y1={256} x2={230} y2={256} label="training" />
          <Box x={240} y={226} w={120} h={60} fill="#ede9fe" stroke="#c4b5fd" label="Model" sub="learned patterns" />
          <Arrow x1={370} y1={256} x2={450} y2={256} label="new data" />
          <Box x={460} y={226} w={150} h={60} fill="#dcfce7" stroke="#86efac" label="Predictions" />
        </Svg>
      );
    case "training-loop":
      return (
        <Svg label={label} viewBox="0 0 640 320">
          <ArrowDef />
          <Box x={40} y={40} w={170} h={70} fill="#f1f5f9" stroke="#cbd5e1" label="1. Example" sub="input + right answer" />
          <Box x={430} y={40} w={170} h={70} fill="#dbeafe" stroke="#93c5fd" label="2. Predict" sub="model makes a guess" />
          <Box x={430} y={210} w={170} h={70} fill="#fee2e2" stroke="#fca5a5" label="3. Measure error" sub="how wrong was it?" />
          <Box x={40} y={210} w={170} h={70} fill="#dcfce7" stroke="#86efac" label="4. Adjust" sub="nudge parameters" />
          <Arrow x1={220} y1={75} x2={420} y2={75} />
          <Arrow x1={515} y1={120} x2={515} y2={200} />
          <Arrow x1={420} y1={245} x2={220} y2={245} />
          <Arrow x1={125} y1={200} x2={125} y2={120} label="" />
          <text x={320} y={165} textAnchor="middle" fontSize={15} fontWeight={700} fill={ink}>Repeat millions of times</text>
        </Svg>
      );
    case "next-token":
      return (
        <Svg label={label} viewBox="0 0 640 300">
          <ArrowDef />
          <rect x={20} y={40} width={300} height={56} rx={12} fill="#f1f5f9" stroke="#cbd5e1" strokeWidth={2} />
          <text x={36} y={74} fontSize={17} fill={ink}>The capital of France is</text>
          <Arrow x1={330} y1={68} x2={380} y2={68} />
          <text x={390} y={34} fontSize={14} fontWeight={700} fill={muted}>Next-token scores</text>
          {[
            ["Paris", 0.92, "#2563eb"],
            ["a", 0.03, "#94a3b8"],
            ["located", 0.02, "#94a3b8"],
            ["Lyon", 0.01, "#94a3b8"],
          ].map(([word, p, color], i) => (
            <g key={word as string}>
              <text x={390} y={70 + i * 34} fontSize={15} fill={ink}>{word as string}</text>
              <rect x={470} y={56 + i * 34} width={Math.max(4, (p as number) * 110)} height={18} rx={4} fill={color as string} />
              <text x={630} y={70 + i * 34} textAnchor="end" fontSize={13} fill={muted}>{Math.round((p as number) * 100)}%</text>
            </g>
          ))}
          <rect x={20} y={210} width={600} height={56} rx={12} fill="#eff6ff" stroke="#93c5fd" strokeWidth={2} />
          <text x={36} y={244} fontSize={17} fill={ink}>
            The capital of France is <tspan fontWeight={700} fill="#1d4ed8">Paris</tspan> … then predict the next token again
          </text>
          <Arrow x1={540} y1={190} x2={540} y2={205} />
        </Svg>
      );
    case "context-window":
      return (
        <Svg label={label} viewBox="0 0 640 330">
          <rect x={20} y={20} width={600} height={290} rx={18} fill="#ffffff" stroke="#64748b" strokeWidth={2} strokeDasharray="8 6" />
          <text x={40} y={50} fontSize={15} fontWeight={700} fill={muted}>Context window (limited number of tokens)</text>
          <Box x={40} y={66} w={260} h={48} fill="#ede9fe" stroke="#c4b5fd" label="System instructions" />
          <Box x={320} y={66} w={280} h={48} fill="#f1f5f9" stroke="#cbd5e1" label="Chat history so far" />
          <Box x={40} y={126} w={560} h={56} fill="#fef3c7" stroke="#fcd34d" label="Documents or data you include" />
          <Box x={40} y={194} w={560} h={44} fill="#dbeafe" stroke="#93c5fd" label="Your question" />
          <Box x={40} y={250} w={560} h={44} fill="#dcfce7" stroke="#86efac" label="The model's answer (also uses the space)" />
        </Svg>
      );
    case "verify-loop":
      return (
        <Svg label={label} viewBox="0 0 640 260">
          {[
            { x: 20, fill: "#dcfce7", stroke: "#86efac", title: "Low risk", sub: "Brainstorms, rewording", act: "Quick read" },
            { x: 230, fill: "#fef3c7", stroke: "#fcd34d", title: "Medium risk", sub: "Internal reports, code", act: "Check facts, run tests" },
            { x: 440, fill: "#fee2e2", stroke: "#fca5a5", title: "High risk", sub: "Customers, money, people", act: "Source checks + second reviewer" },
          ].map((c) => (
            <g key={c.title}>
              <rect x={c.x} y={30} width={180} height={200} rx={16} fill={c.fill} stroke={c.stroke} strokeWidth={2} />
              <text x={c.x + 90} y={70} textAnchor="middle" fontSize={18} fontWeight={700} fill={ink}>{c.title}</text>
              <text x={c.x + 90} y={100} textAnchor="middle" fontSize={13} fill={muted}>{c.sub}</text>
              <line x1={c.x + 20} y1={125} x2={c.x + 160} y2={125} stroke={c.stroke} strokeWidth={2} />
              <text x={c.x + 90} y={160} textAnchor="middle" fontSize={14} fontWeight={700} fill={ink}>Check:</text>
              {c.act.split(" + ").map((line, i) => (
                <text key={line} x={c.x + 90} y={185 + i * 20} textAnchor="middle" fontSize={13} fill={ink}>{line}</text>
              ))}
            </g>
          ))}
        </Svg>
      );
    case "prompt-anatomy":
      return (
        <Svg label={label} viewBox="0 0 640 300">
          {[
            ["Role", "Who should it act as?", "#ede9fe", "#c4b5fd"],
            ["Task", "What exactly to do", "#dbeafe", "#93c5fd"],
            ["Context", "What it can't know", "#dbeafe", "#93c5fd"],
            ["Format", "Shape of the answer", "#dbeafe", "#93c5fd"],
            ["Constraints", "Limits and rules", "#fef3c7", "#fcd34d"],
            ["Examples", "Show a good output", "#dcfce7", "#86efac"],
          ].map(([title, sub, fill, stroke], i) => (
            <Box key={title} x={20 + (i % 3) * 205} y={30 + Math.floor(i / 3) * 130} w={190} h={100} fill={fill} stroke={stroke} label={title} sub={sub} />
          ))}
          <text x={320} y={292} textAnchor="middle" fontSize={13} fill={muted}>Blue blocks (task, context, format) make the biggest difference</text>
        </Svg>
      );
    case "prompt-chain":
      return (
        <Svg label={label} viewBox="0 0 640 250">
          <ArrowDef />
          <Box x={10} y={70} w={120} h={70} fill="#f1f5f9" stroke="#cbd5e1" label="Input" sub="200 reviews" />
          <Arrow x1={135} y1={105} x2={165} y2={105} />
          <Box x={170} y={60} w={130} h={90} fill="#dbeafe" stroke="#93c5fd" label="1. Extract" sub="list each point" />
          <Arrow x1={305} y1={105} x2={335} y2={105} />
          <Box x={340} y={60} w={130} h={90} fill="#ede9fe" stroke="#c4b5fd" label="2. Classify" sub="area + sentiment" />
          <Arrow x1={475} y1={105} x2={505} y2={105} />
          <Box x={510} y={60} w={120} h={90} fill="#dcfce7" stroke="#86efac" label="3. Summarise" sub="top issues" />
          <text x={320} y={200} textAnchor="middle" fontSize={14} fill={muted}>Check or fix the output between steps; improve one step without touching the others</text>
        </Svg>
      );
    case "embedding-space":
      return (
        <Svg label={label} viewBox="0 0 640 330">
          <rect x={20} y={20} width={600} height={290} rx={18} fill="#ffffff" stroke="#cbd5e1" strokeWidth={2} />
          {[
            { cx: 160, cy: 110, fill: "#dbeafe", stroke: "#3b82f6", title: "Login and passwords", items: ["\"reset my password\"", "\"can't sign in\"", "\"forgotten login\""] },
            { cx: 470, cy: 110, fill: "#dcfce7", stroke: "#22c55e", title: "Billing", items: ["\"charged twice\"", "\"refund please\"", "\"invoice copy\""] },
            { cx: 400, cy: 240, fill: "#fef3c7", stroke: "#f59e0b", title: "Delivery", items: ["\"where is my parcel\"", "\"late order\""] },
          ].map((g) => (
            <g key={g.title}>
              <ellipse cx={g.cx} cy={g.cy} rx={135} ry={60} fill={g.fill} stroke={g.stroke} strokeWidth={2} opacity={0.9} />
              <text x={g.cx} y={g.cy - 30} textAnchor="middle" fontSize={15} fontWeight={700} fill={ink}>{g.title}</text>
              {g.items.map((item, i) => (
                <text key={item} x={g.cx} y={g.cy - 6 + i * 20} textAnchor="middle" fontSize={13} fill={ink}>{item}</text>
              ))}
            </g>
          ))}
          <circle cx={262} cy={150} r={8} fill="#dc2626" />
          <text x={36} y={232} fontSize={13} fontWeight={700} fill="#b91c1c">● Question:</text>
          <text x={36} y={252} fontSize={13} fontWeight={700} fill="#b91c1c">&quot;locked out of</text>
          <text x={36} y={270} fontSize={13} fontWeight={700} fill="#b91c1c">my account&quot;</text>
          <text x={36} y={292} fontSize={12} fill={muted}>lands near login texts</text>
        </Svg>
      );
    case "rag-pipeline":
      return (
        <Svg label={label} viewBox="0 0 640 360">
          <ArrowDef />
          <text x={20} y={30} fontSize={15} fontWeight={700} fill={muted}>Preparation (ahead of time)</text>
          <Box x={20} y={42} w={130} h={60} fill="#f1f5f9" stroke="#cbd5e1" label="Documents" />
          <Arrow x1={155} y1={72} x2={185} y2={72} />
          <Box x={190} y={42} w={130} h={60} fill="#f1f5f9" stroke="#cbd5e1" label="Split into chunks" />
          <Arrow x1={325} y1={72} x2={355} y2={72} />
          <Box x={360} y={42} w={120} h={60} fill="#f1f5f9" stroke="#cbd5e1" label="Embed" />
          <Arrow x1={485} y1={72} x2={515} y2={72} />
          <Box x={520} y={42} w={110} h={60} fill="#fef3c7" stroke="#fcd34d" label="Vector store" />
          <text x={20} y={160} fontSize={15} fontWeight={700} fill={muted}>Answering (every question)</text>
          <Box x={20} y={175} w={130} h={70} fill="#dbeafe" stroke="#93c5fd" label="Question" />
          <Arrow x1={155} y1={210} x2={185} y2={210} />
          <Box x={190} y={175} w={130} h={70} fill="#fef3c7" stroke="#fcd34d" label="1. Retrieve" sub="top passages" />
          <line x1={575} y1={108} x2={575} y2={140} stroke={muted} strokeWidth={2} strokeDasharray="5 4" />
          <line x1={575} y1={140} x2={255} y2={140} stroke={muted} strokeWidth={2} strokeDasharray="5 4" />
          <Arrow x1={255} y1={140} x2={255} y2={170} />
          <Arrow x1={325} y1={210} x2={355} y2={210} />
          <Box x={360} y={175} w={120} h={70} fill="#ede9fe" stroke="#c4b5fd" label="2. Augment" sub="add to prompt" />
          <Arrow x1={485} y1={210} x2={515} y2={210} />
          <Box x={520} y={175} w={110} h={70} fill="#ede9fe" stroke="#c4b5fd" label="3. Generate" />
          <Arrow x1={575} y1={250} x2={575} y2={280} />
          <Box x={300} y={285} w={330} h={60} fill="#dcfce7" stroke="#86efac" label="Answer with sources" sub="[Leave Policy v4, s.3.2]" />
        </Svg>
      );
    case "agent-loop":
      return (
        <Svg label={label} viewBox="0 0 640 340">
          <ArrowDef />
          <Box x={20} y={135} w={130} h={70} fill="#f1f5f9" stroke="#cbd5e1" label="Goal" sub="from the user" />
          <Arrow x1={150} y1={150} x2={215} y2={100} />
          <Box x={205} y={30} w={170} h={70} fill="#ede9fe" stroke="#c4b5fd" label="Decide next step" sub="model" />
          <Box x={445} y={135} w={170} h={70} fill="#dbeafe" stroke="#93c5fd" label="Run a tool" sub="application" />
          <Box x={205} y={240} w={170} h={70} fill="#fef3c7" stroke="#fcd34d" label="Observe result" sub="back to the model" />
          <Arrow x1={380} y1={65} x2={500} y2={130} />
          <Arrow x1={500} y1={210} x2={380} y2={270} />
          <Arrow x1={290} y1={235} x2={290} y2={105} />
          <text x={480} y={265} fontSize={13} fontWeight={700} fill="#b91c1c">Guardrails:</text>
          <text x={480} y={283} fontSize={12} fill={ink}>step limit · approval</text>
          <text x={480} y={300} fontSize={12} fill={ink}>least privilege · logs</text>
          <Arrow x1={380} y1={42} x2={440} y2={42} />
          <text x={446} y={47} fontSize={14} fontWeight={700} fill="#15803d">Done → answer</text>
        </Svg>
      );
    case "eval-cycle":
      return (
        <Svg label={label} viewBox="0 0 640 330">
          <ArrowDef />
          <Box x={235} y={20} w={170} h={64} fill="#f1f5f9" stroke="#cbd5e1" label="1. Baseline" sub="score current version" />
          <Box x={455} y={130} w={170} h={64} fill="#ede9fe" stroke="#c4b5fd" label="2. Change" sub="prompt, model, docs" />
          <Box x={235} y={245} w={170} h={64} fill="#dbeafe" stroke="#93c5fd" label="3. Compare" sub="same eval set" />
          <Box x={15} y={130} w={170} h={64} fill="#fee2e2" stroke="#fca5a5" label="4. Learn" sub="fix + add new cases" />
          <Arrow x1={410} y1={60} x2={500} y2={125} />
          <Arrow x1={530} y1={200} x2={410} y2={265} />
          <Arrow x1={230} y1={270} x2={110} y2={200} />
          <Arrow x1={110} y1={125} x2={230} y2={60} />
          <text x={320} y={150} textAnchor="middle" fontSize={15} fontWeight={700} fill={ink}>Evaluation set</text>
          <text x={320} y={172} textAnchor="middle" fontSize={12} fill={muted}>typical · edge · tricky · safety</text>
          <text x={320} y={190} textAnchor="middle" fontSize={12} fill={muted}>+ monitoring after release</text>
        </Svg>
      );
    case "cost-levers":
      return (
        <Svg label={label} viewBox="0 0 640 300">
          {[
            ["Less context", "send only what's needed", "#dbeafe", "#93c5fd"],
            ["Right-size model", "small for simple steps", "#ede9fe", "#c4b5fd"],
            ["Cache", "reuse repeated work", "#dcfce7", "#86efac"],
            ["Batch", "bulk, non-urgent jobs", "#fef3c7", "#fcd34d"],
            ["Limit output", "concise answers", "#fce7f3", "#f9a8d4"],
          ].map(([title, sub, fill, stroke], i) => (
            <Box key={title} x={20 + (i % 3) * 205} y={30 + Math.floor(i / 3) * 120} w={190} h={95} fill={fill} stroke={stroke} label={title} sub={sub} />
          ))}
          <rect x={430} y={150} width={190} height={95} rx={14} fill="#ffffff" stroke="#64748b" strokeWidth={2} strokeDasharray="6 5" />
          <text x={525} y={190} textAnchor="middle" fontSize={15} fontWeight={700} fill={ink}>Then re-check</text>
          <text x={525} y={212} textAnchor="middle" fontSize={13} fill={muted}>quality with evals</text>
          <text x={320} y={285} textAnchor="middle" fontSize={13} fill={muted}>Most levers cut both cost and waiting time</text>
        </Svg>
      );
    case "sdlc-ai":
      return (
        <Svg label={label} viewBox="0 0 640 300">
          <ArrowDef />
          {[
            ["Discover", "summarise feedback"],
            ["Specify", "draft stories, find gaps"],
            ["Design", "compare options"],
            ["Build", "suggest + explain code"],
            ["Test", "test ideas, data"],
            ["Release", "notes, incidents"],
            ["Support", "draft replies, route"],
          ].map(([title, sub], i) => {
            const col = i < 4 ? i : 3 - (i - 4);
            const x = 15 + col * 157;
            const y = i < 4 ? 30 : 165;
            return (
              <g key={title}>
                <Box x={x} y={y} w={140} h={95} fill={i % 2 ? "#ede9fe" : "#dbeafe"} stroke={i % 2 ? "#c4b5fd" : "#93c5fd"} label={title} sub={sub} />
                {i < 3 && <Arrow x1={x + 142} y1={y + 47} x2={x + 155} y2={y + 47} />}
                {i >= 4 && i < 6 && <Arrow x1={x - 2} y1={y + 47} x2={x - 15} y2={y + 47} />}
              </g>
            );
          })}
          <Arrow x1={555} y1={130} x2={555} y2={160} />
          <text x={85} y={205} textAnchor="middle" fontSize={14} fontWeight={700} fill={ink}>People own</text>
          <text x={85} y={225} textAnchor="middle" fontSize={14} fontWeight={700} fill={ink}>every decision</text>
        </Svg>
      );
    case "llm-app-architecture":
      return (
        <Svg label={label} viewBox="0 0 640 300">
          <ArrowDef />
          <Box x={10} y={95} w={120} h={80} fill="#f1f5f9" stroke="#cbd5e1" label="User's app" sub="browser / mobile" />
          <Arrow x1={135} y1={135} x2={175} y2={135} />
          <rect x={180} y={20} width={270} height={240} rx={16} fill="#eff6ff" stroke="#93c5fd" strokeWidth={2} />
          <text x={315} y={46} textAnchor="middle" fontSize={16} fontWeight={700} fill="#1d4ed8">Your backend</text>
          {[
            ["Auth + limits", 62],
            ["Prompt template v3", 104],
            ["Validate output", 146],
            ["Log + cost tracking", 188],
          ].map(([text, y]) => (
            <g key={text as string}>
              <rect x={200} y={y as number} width={230} height={34} rx={10} fill="#ffffff" stroke="#bfdbfe" strokeWidth={1.5} />
              <text x={315} y={(y as number) + 22} textAnchor="middle" fontSize={14} fill={ink}>{text as string}</text>
            </g>
          ))}
          <text x={315} y={244} textAnchor="middle" fontSize={12} fill={muted}>🔑 API key stays here</text>
          <Arrow x1={455} y1={120} x2={495} y2={120} label="request" />
          <Arrow x1={495} y1={160} x2={455} y2={160} label="response" />
          <Box x={500} y={95} w={130} h={80} fill="#ede9fe" stroke="#c4b5fd" label="Model API" sub="provider" />
        </Svg>
      );
    case "chunking-overlap":
      return (
        <Svg label={label} viewBox="0 0 640 280">
          <rect x={20} y={20} width={600} height={70} rx={12} fill="#f1f5f9" stroke="#cbd5e1" strokeWidth={2} />
          <text x={36} y={48} fontSize={15} fontWeight={700} fill={ink}>Leave Policy v4</text>
          <text x={36} y={72} fontSize={13} fill={muted}>§1 Eligibility … §2 Requesting leave … §3 Carry-over … §4 Sick leave …</text>
          {[
            { x: 20, label: "Chunk 1", sub: "§1 + start of §2", fill: "#dbeafe", stroke: "#3b82f6" },
            { x: 163, label: "Chunk 2", sub: "end of §2 + §3", fill: "#ede9fe", stroke: "#8b5cf6" },
            { x: 306, label: "Chunk 3", sub: "§3 + start of §4", fill: "#dcfce7", stroke: "#22c55e" },
            { x: 449, label: "Chunk 4", sub: "§4", fill: "#fef3c7", stroke: "#f59e0b" },
          ].map((c) => (
            <g key={c.label}>
              <rect x={c.x} y={120} width={171} height={80} rx={12} fill={c.fill} stroke={c.stroke} strokeWidth={2} opacity={0.85} />
              <text x={c.x + 86} y={152} textAnchor="middle" fontSize={15} fontWeight={700} fill={ink}>{c.label}</text>
              <text x={c.x + 86} y={174} textAnchor="middle" fontSize={12} fill={muted}>{c.sub}</text>
            </g>
          ))}
          <text x={320} y={232} textAnchor="middle" fontSize={13} fill={ink}>Overlapping edges keep context · each chunk stores metadata:</text>
          <text x={320} y={254} textAnchor="middle" fontSize={13} fontWeight={700} fill="#1d4ed8">title · section · version · date · access group</text>
        </Svg>
      );
    case "mcp-architecture":
      return (
        <Svg label={label} viewBox="0 0 640 320">
          <ArrowDef />
          <rect x={20} y={40} width={230} height={240} rx={16} fill="#ede9fe" stroke="#c4b5fd" strokeWidth={2} />
          <text x={135} y={68} textAnchor="middle" fontSize={16} fontWeight={700} fill="#6d28d9">MCP host</text>
          <text x={135} y={88} textAnchor="middle" fontSize={12} fill={muted}>AI assistant, IDE or agent</text>
          {["Client A", "Client B", "Client C"].map((c, i) => (
            <g key={c}>
              <rect x={45} y={105 + i * 56} width={180} height={42} rx={10} fill="#ffffff" stroke="#c4b5fd" strokeWidth={1.5} />
              <text x={135} y={131 + i * 56} textAnchor="middle" fontSize={14} fill={ink}>{c}</text>
              <Arrow x1={230} y1={126 + i * 56} x2={355} y2={126 + i * 56} />
            </g>
          ))}
          {[
            ["Ticket server", "tools: create, search"],
            ["Docs server", "resources: pages"],
            ["Database server", "tools: read-only query"],
          ].map(([title, sub], i) => (
            <Box key={title} x={360} y={100 + i * 56} w={260} h={50} fill="#dbeafe" stroke="#93c5fd" label={title} sub={sub} />
          ))}
          <text x={490} y={300} textAnchor="middle" fontSize={12} fill={muted}>Servers expose tools · resources · prompts</text>
        </Svg>
      );
    case "defense-layers":
      return (
        <Svg label={label} viewBox="0 0 640 320">
          {[
            ["Input checks: size, rate, abuse patterns", "#f1f5f9", "#cbd5e1"],
            ["Separation: untrusted content marked as data", "#dbeafe", "#93c5fd"],
            ["Least privilege: scoped tools and data", "#ede9fe", "#c4b5fd"],
            ["Output handling: validate, escape, never execute blindly", "#fef3c7", "#fcd34d"],
            ["Human approval for risky actions", "#fee2e2", "#fca5a5"],
            ["Monitoring, alerts and a kill switch", "#dcfce7", "#86efac"],
          ].map(([text, fill, stroke], i) => (
            <g key={text}>
              <rect x={20 + i * 12} y={18 + i * 48} width={600 - i * 24} height={40} rx={10} fill={fill} stroke={stroke} strokeWidth={2} />
              <text x={320} y={44 + i * 48} textAnchor="middle" fontSize={15} fontWeight={600} fill={ink}>{`${i + 1}. ${text}`}</text>
            </g>
          ))}
        </Svg>
      );
    case "ai-production-loop":
      return (
        <Svg label={label} viewBox="0 0 640 320">
          <ArrowDef />
          <Box x={235} y={20} w={170} h={64} fill="#dbeafe" stroke="#93c5fd" label="Release" sub="flag, shadow, 1→100%" />
          <Box x={455} y={130} w={170} h={64} fill="#ede9fe" stroke="#c4b5fd" label="Observe" sub="traces + dashboards" />
          <Box x={235} y={240} w={170} h={64} fill="#fef3c7" stroke="#fcd34d" label="Learn" sub="feedback + samples" />
          <Box x={15} y={130} w={170} h={64} fill="#dcfce7" stroke="#86efac" label="Improve" sub="fix + re-run evals" />
          <Arrow x1={410} y1={60} x2={500} y2={125} />
          <Arrow x1={530} y1={200} x2={410} y2={260} />
          <Arrow x1={230} y1={265} x2={110} y2={200} />
          <Arrow x1={110} y1={125} x2={230} y2={60} />
          <text x={320} y={152} textAnchor="middle" fontSize={14} fontWeight={700} fill="#b91c1c">Incident?</text>
          <text x={320} y={172} textAnchor="middle" fontSize={13} fill={ink}>flag off → trace → fix</text>
        </Svg>
      );
    case "eval-stages":
      return (
        <Svg label={label} viewBox="0 0 640 260">
          <ArrowDef />
          {[
            ["Prototype", "promising?", "small hand-checked set", "#f1f5f9", "#cbd5e1"],
            ["Development", "better each change?", "eval set per change", "#dbeafe", "#93c5fd"],
            ["Pre-release", "meets thresholds?", "full eval + red team", "#ede9fe", "#c4b5fd"],
            ["Production", "working for users?", "feedback + A/B + drift", "#dcfce7", "#86efac"],
          ].map(([title, question, method, fill, stroke], i) => (
            <g key={title}>
              <rect x={10 + i * 158} y={40} width={145} height={170} rx={14} fill={fill} stroke={stroke} strokeWidth={2} />
              <text x={82 + i * 158} y={72} textAnchor="middle" fontSize={16} fontWeight={700} fill={ink}>{title}</text>
              <text x={82 + i * 158} y={110} textAnchor="middle" fontSize={13} fontWeight={700} fill="#6d28d9">{question}</text>
              <text x={82 + i * 158} y={150} textAnchor="middle" fontSize={12} fill={ink}>{method}</text>
              {i < 3 && <Arrow x1={157 + i * 158} y1={125} x2={166 + i * 158} y2={125} />}
            </g>
          ))}
          <text x={320} y={242} textAnchor="middle" fontSize={13} fill={muted}>Each stage answers a different question</text>
        </Svg>
      );
    case "dataset-coverage":
      return (
        <Svg label={label} viewBox="0 0 640 300">
          {["Easy", "Typical", "Hard", "Adversarial"].map((col, c) => (
            <text key={col} x={215 + c * 110} y={40} textAnchor="middle" fontSize={14} fontWeight={700} fill={ink}>{col}</text>
          ))}
          {[
            ["Policy Q&A", [12, 30, 15, 10]],
            ["Summarise", [8, 20, 10, 6]],
            ["Extract fields", [10, 18, 0, 4]],
            ["No answer / out of scope", [0, 8, 6, 5]],
          ].map(([row, counts], r) => (
            <g key={row as string}>
              <text x={150} y={84 + r * 52} textAnchor="end" fontSize={13} fontWeight={600} fill={ink}>{row as string}</text>
              {(counts as number[]).map((n, c) => (
                <g key={c}>
                  <rect x={162 + c * 110} y={58 + r * 52} width={100} height={42} rx={8} fill={n === 0 ? "#fee2e2" : n < 8 ? "#fef3c7" : "#dcfce7"} stroke={n === 0 ? "#ef4444" : n < 8 ? "#f59e0b" : "#22c55e"} strokeWidth={1.5} />
                  <text x={212 + c * 110} y={84 + r * 52} textAnchor="middle" fontSize={14} fontWeight={700} fill={ink}>{n === 0 ? "gap!" : n}</text>
                </g>
              ))}
            </g>
          ))}
          <text x={320} y={286} textAnchor="middle" fontSize={13} fill={muted}>Also tag each case by language, region and user group</text>
        </Svg>
      );
    case "judge-calibration":
      return (
        <Svg label={label} viewBox="0 0 640 300">
          <ArrowDef />
          <Box x={20} y={110} w={140} h={70} fill="#f1f5f9" stroke="#cbd5e1" label="100 outputs" sub="same sample" />
          <Arrow x1={165} y1={130} x2={235} y2={80} />
          <Arrow x1={165} y1={160} x2={235} y2={215} />
          <Box x={240} y={45} w={160} h={70} fill="#dbeafe" stroke="#93c5fd" label="Human scores" sub="with the rubric" />
          <Box x={240} y={180} w={160} h={70} fill="#ede9fe" stroke="#c4b5fd" label="Judge scores" sub="same rubric" />
          <Arrow x1={405} y1={80} x2={470} y2={135} />
          <Arrow x1={405} y1={215} x2={470} y2={160} />
          <Box x={475} y={110} w={150} h={75} fill="#dcfce7" stroke="#86efac" label="Agreement" sub="e.g. 92% · kappa" />
          <text x={550} y={215} textAnchor="middle" fontSize={12} fill={muted}>low? fix rubric or</text>
          <text x={550} y={232} textAnchor="middle" fontSize={12} fill={muted}>judge prompt, re-test</text>
        </Svg>
      );
    case "attack-surface":
      return (
        <Svg label={label} viewBox="0 0 640 320">
          <ArrowDef />
          {["User messages", "Uploaded files", "Retrieved docs", "Web pages", "Tool results"].map((src, i) => (
            <g key={src}>
              <rect x={15} y={25 + i * 56} width={160} height={42} rx={10} fill="#fee2e2" stroke="#fca5a5" strokeWidth={1.5} />
              <text x={95} y={51 + i * 56} textAnchor="middle" fontSize={14} fill={ink}>{src}</text>
              <Arrow x1={180} y1={46 + i * 56} x2={248} y2={160} />
            </g>
          ))}
          <Box x={255} y={115} w={130} h={90} fill="#ede9fe" stroke="#c4b5fd" label="AI system" sub="model + tools" />
          {[
            ["Shown to users", "#fef3c7", "#fcd34d"],
            ["Stored", "#fef3c7", "#fcd34d"],
            ["Sent (email, API)", "#fef3c7", "#fcd34d"],
            ["Actions taken", "#fef3c7", "#fcd34d"],
          ].map(([out, fill, stroke], i) => (
            <g key={out}>
              <Arrow x1={390} y1={160} x2={450} y2={56 + i * 64} />
              <rect x={455} y={35 + i * 64} width={170} height={42} rx={10} fill={fill} stroke={stroke} strokeWidth={1.5} />
              <text x={540} y={61 + i * 64} textAnchor="middle" fontSize={14} fill={ink}>{out}</text>
            </g>
          ))}
          <text x={95} y={312} textAnchor="middle" fontSize={12} fontWeight={700} fill="#b91c1c">untrusted inputs</text>
          <text x={540} y={312} textAnchor="middle" fontSize={12} fontWeight={700} fill="#92400e">where harm happens</text>
        </Svg>
      );
    case "eval-pipeline":
      return (
        <Svg label={label} viewBox="0 0 640 300">
          <ArrowDef />
          {[
            ["Change", "prompt, model, docs", "#f1f5f9", "#cbd5e1"],
            ["Unit tests", "mocks, every commit", "#dbeafe", "#93c5fd"],
            ["Smoke eval", "subset + zero-tolerance", "#dbeafe", "#93c5fd"],
            ["Full eval", "all slices + attacks", "#ede9fe", "#c4b5fd"],
          ].map(([title, sub, fill, stroke], i) => (
            <g key={title}>
              <Box x={10 + i * 158} y={30} w={145} h={78} fill={fill} stroke={stroke} label={title} sub={sub} />
              {i < 3 && <Arrow x1={157 + i * 158} y1={69} x2={166 + i * 158} y2={69} />}
            </g>
          ))}
          <Arrow x1={556} y1={112} x2={556} y2={145} />
          <Box x={440} y={150} w={190} h={78} fill="#fef3c7" stroke="#fcd34d" label="Gate" sub="vs baseline + thresholds" />
          <Arrow x1={435} y1={189} x2={355} y2={189} label="pass" />
          <Box x={200} y={150} w={150} h={78} fill="#dcfce7" stroke="#86efac" label="Release" sub="gradual rollout" />
          <Arrow x1={195} y1={189} x2={165} y2={189} />
          <Box x={10} y={150} w={150} h={78} fill="#dcfce7" stroke="#86efac" label="Production" sub="feedback, A/B, drift" />
          <path d="M 85 233 C 85 290, 320 290, 320 260" fill="none" stroke={muted} strokeWidth={2} strokeDasharray="6 5" />
          <text x={210} y={290} textAnchor="middle" fontSize={12} fill={muted}>failures become new dataset cases</text>
        </Svg>
      );
    case "ai-platform":
      return (
        <Svg label={label} viewBox="0 0 640 330">
          {["Support copilot", "Policy assistant", "Doc summariser", "Sales drafts"].map((feature, i) => (
            <g key={feature}>
              <rect x={15 + i * 155} y={15} width={145} height={46} rx={10} fill="#dbeafe" stroke="#93c5fd" strokeWidth={1.5} />
              <text x={87 + i * 155} y={44} textAnchor="middle" fontSize={14} fontWeight={700} fill={ink}>{feature}</text>
            </g>
          ))}
          <text x={320} y={84} textAnchor="middle" fontSize={12} fill={muted}>features (owned by product teams)</text>
          <rect x={15} y={96} width={610} height={150} rx={14} fill="#ede9fe" stroke="#c4b5fd" strokeWidth={2} />
          {[
            ["Prompt registry", "versioned config"],
            ["Retrieval", "search + permissions"],
            ["Tools / MCP", "scoped credentials"],
            ["Guardrails", "input + output checks"],
          ].map(([title, sub], i) => (
            <g key={title}>
              <rect x={28 + i * 150} y={110} width={138} height={56} rx={10} fill="#ffffff" stroke="#c4b5fd" strokeWidth={1.5} />
              <text x={97 + i * 150} y={134} textAnchor="middle" fontSize={14} fontWeight={700} fill={ink}>{title}</text>
              <text x={97 + i * 150} y={154} textAnchor="middle" fontSize={12} fill={muted}>{sub}</text>
            </g>
          ))}
          <rect x={28} y={178} width={438} height={56} rx={10} fill="#ffffff" stroke="#c4b5fd" strokeWidth={1.5} />
          <text x={247} y={202} textAnchor="middle" fontSize={14} fontWeight={700} fill={ink}>AI gateway</text>
          <text x={247} y={222} textAnchor="middle" fontSize={12} fill={muted}>keys · routing · limits · caching · fallbacks · logs</text>
          <rect x={478} y={178} width={138} height={56} rx={10} fill="#ffffff" stroke="#c4b5fd" strokeWidth={1.5} />
          <text x={547} y={202} textAnchor="middle" fontSize={14} fontWeight={700} fill={ink}>Data stores</text>
          <text x={547} y={222} textAnchor="middle" fontSize={12} fill={muted}>history + retention</text>
          <rect x={15} y={256} width={610} height={30} rx={8} fill="#dcfce7" stroke="#86efac" strokeWidth={1.5} />
          <text x={320} y={276} textAnchor="middle" fontSize={13} fontWeight={700} fill={ink}>Observability + evaluation across every layer</text>
          {["Provider A", "Provider B", "Self-hosted"].map((model, i) => (
            <g key={model}>
              <rect x={60 + i * 180} y={296} width={160} height={30} rx={8} fill="#f1f5f9" stroke="#cbd5e1" strokeWidth={1.5} />
              <text x={140 + i * 180} y={316} textAnchor="middle" fontSize={13} fill={ink}>{model}</text>
            </g>
          ))}
        </Svg>
      );
    case "model-decision-ladder":
      return (
        <Svg label={label} viewBox="0 0 640 300">
          {[
            ["1. Prompting", "always start here", "lowest cost and effort", "#dcfce7", "#86efac"],
            ["2. Retrieval (RAG)", "your knowledge, current facts", "low to medium", "#dbeafe", "#93c5fd"],
            ["3. Fine-tuning", "consistent behaviour, cheaper small model", "medium to high", "#fef3c7", "#fcd34d"],
            ["4. Train from scratch", "almost never for typical organisations", "very high", "#fee2e2", "#fca5a5"],
          ].map(([title, when, effort, fill, stroke], i) => (
            <g key={title}>
              <rect x={20 + i * 50} y={225 - i * 62} width={380} height={52} rx={10} fill={fill} stroke={stroke} strokeWidth={2} />
              <text x={36 + i * 50} y={247 - i * 62} fontSize={15} fontWeight={700} fill={ink}>{title}</text>
              <text x={36 + i * 50} y={266 - i * 62} fontSize={12} fill={muted}>{when}</text>
              <text x={386 + i * 50} y={247 - i * 62} textAnchor="end" fontSize={12} fontWeight={600} fill={muted}>{effort}</text>
            </g>
          ))}
          <line x1={600} y1={270} x2={600} y2={40} stroke={muted} strokeWidth={2} strokeDasharray="5 4" />
          <text x={610} y={160} fontSize={12} fill={muted} transform="rotate(90 610 160)" textAnchor="middle">cost, data and effort rise</text>
        </Svg>
      );
    case "governance-controls":
      return (
        <Svg label={label} viewBox="0 0 640 320">
          <ArrowDef />
          <circle cx={320} cy={160} r={58} fill="#ede9fe" stroke="#c4b5fd" strokeWidth={2} />
          <text x={320} y={156} textAnchor="middle" fontSize={15} fontWeight={700} fill={ink}>AI system</text>
          <text x={320} y={176} textAnchor="middle" fontSize={12} fill={muted}>with an owner</text>
          <Box x={235} y={10} w={170} h={64} fill="#dbeafe" stroke="#93c5fd" label="1. Inventory" sub="register every use" />
          <Box x={455} y={110} w={175} h={64} fill="#fef3c7" stroke="#fcd34d" label="2. Classify risk" sub="low · medium · high" />
          <Box x={235} y={246} w={170} h={64} fill="#dcfce7" stroke="#86efac" label="3. Apply controls" sub="proportionate to risk" />
          <Box x={10} y={110} w={175} h={64} fill="#f1f5f9" stroke="#cbd5e1" label="4. Monitor + review" sub="when anything changes" />
          <Arrow x1={410} y1={50} x2={500} y2={105} />
          <Arrow x1={530} y1={180} x2={410} y2={268} />
          <Arrow x1={230} y1={278} x2={110} y2={180} />
          <Arrow x1={110} y1={105} x2={230} y2={50} />
        </Svg>
      );
    case "llm-gateway":
      return (
        <Svg label={label} viewBox="0 0 640 320">
          <ArrowDef />
          {["Feature A", "Feature B", "Feature C", "Batch jobs"].map((feature, i) => (
            <g key={feature}>
              <rect x={10} y={30 + i * 66} width={130} height={46} rx={10} fill="#dbeafe" stroke="#93c5fd" strokeWidth={1.5} />
              <text x={75} y={59 + i * 66} textAnchor="middle" fontSize={14} fontWeight={700} fill={ink}>{feature}</text>
              <Arrow x1={145} y1={53 + i * 66} x2={200} y2={160} />
            </g>
          ))}
          <rect x={205} y={25} width={220} height={270} rx={14} fill="#ede9fe" stroke="#c4b5fd" strokeWidth={2} />
          <text x={315} y={54} textAnchor="middle" fontSize={16} fontWeight={700} fill={ink}>AI gateway</text>
          {["auth + keys", "quotas + rate limits", "guardrail hooks", "cache", "routing + fallbacks", "logs, tokens, cost"].map((step, i) => (
            <g key={step}>
              <rect x={222} y={68 + i * 36} width={186} height={28} rx={7} fill="#ffffff" stroke="#c4b5fd" strokeWidth={1.2} />
              <text x={315} y={87 + i * 36} textAnchor="middle" fontSize={13} fill={ink}>{step}</text>
            </g>
          ))}
          {[
            ["Large model", "complex tasks", "#dcfce7", "#86efac"],
            ["Small model", "simple, fast", "#dcfce7", "#86efac"],
            ["Backup provider", "during outages", "#fef3c7", "#fcd34d"],
          ].map(([title, sub, fill, stroke], i) => (
            <g key={title}>
              <Arrow x1={430} y1={160} x2={480} y2={68 + i * 92} />
              <Box x={485} y={36 + i * 92} w={145} h={66} fill={fill} stroke={stroke} label={title} sub={sub} />
            </g>
          ))}
        </Svg>
      );
    case "ai-project-stages":
      return (
        <Svg label={label} viewBox="0 0 640 280">
          {[
            ["Discovery", "worth solving?", 1],
            ["Proof of concept", "can AI do it?", 2],
            ["Pilot", "real users?", 3],
            ["Production", "run reliably", 4],
            ["Operate", "keep improving", 4],
          ].map(([title, question, size], i) => {
            const h = 40 + (size as number) * 24;
            return (
              <g key={title as string}>
                <rect x={10 + i * 126} y={190 - h} width={104} height={h} rx={10} fill={["#dbeafe", "#ede9fe", "#fef3c7", "#dcfce7", "#dcfce7"][i]} stroke={["#93c5fd", "#c4b5fd", "#fcd34d", "#86efac", "#86efac"][i]} strokeWidth={2} />
                <text x={62 + i * 126} y={212} textAnchor="middle" fontSize={14} fontWeight={700} fill={ink}>{title as string}</text>
                <text x={62 + i * 126} y={232} textAnchor="middle" fontSize={12} fill={muted}>{question as string}</text>
                {i < 3 && (
                  <polygon points={`${118 + i * 126},${150} ${125 + i * 126},${139} ${132 + i * 126},${150} ${125 + i * 126},${161}`} fill="#f59e0b" />
                )}
              </g>
            );
          })}
          <text x={20} y={30} fontSize={13} fill={muted}>investment grows only after each gate is passed</text>
          <polygon points="468,25 475,15 482,25 475,35" fill="#f59e0b" />
          <text x={490} y={30} fontSize={13} fontWeight={700} fill="#92400e">go/no-go gate</text>
          <text x={320} y={264} textAnchor="middle" fontSize={12} fill={muted}>each gate: go · pivot · stop, decided on agreed evidence</text>
        </Svg>
      );
    case "ai-plan-cone":
      return (
        <Svg label={label} viewBox="0 0 640 280">
          <path d="M 40 40 L 600 120 L 600 150 L 40 230 Z" fill="#ede9fe" stroke="#c4b5fd" strokeWidth={2} />
          <line x1={40} y1={135} x2={600} y2={135} stroke={muted} strokeWidth={1.5} strokeDasharray="5 4" />
          {[
            [40, "Idea", "± wide range"],
            [200, "Discovery", ""],
            [360, "PoC results", ""],
            [520, "Pilot results", "firm estimate"],
          ].map(([x, title, note]) => (
            <g key={title as string}>
              <line x1={x as number} y1={30} x2={x as number} y2={240} stroke="#cbd5e1" strokeWidth={1} />
              <text x={(x as number) + 6} y={258} fontSize={13} fontWeight={700} fill={ink}>{title as string}</text>
              {note && <text x={(x as number) + 6} y={274} fontSize={12} fill={muted}>{note as string}</text>}
            </g>
          ))}
          <text x={230} y={92} fontSize={12} fill={muted}>optimistic</text>
          <text x={230} y={190} fontSize={12} fill={muted}>pessimistic</text>
          <text x={480} y={128} fontSize={12} fill={muted}>most likely</text>
        </Svg>
      );
    case "ai-risk-matrix":
      return (
        <Svg label={label} viewBox="0 0 640 300">
          {[0, 1, 2].map((row) =>
            [0, 1, 2].map((col) => {
              const score = (2 - row) + col;
              const fill = score >= 3 ? "#fee2e2" : score === 2 ? "#fef3c7" : "#dcfce7";
              const stroke = score >= 3 ? "#fca5a5" : score === 2 ? "#fcd34d" : "#86efac";
              return <rect key={`${row}-${col}`} x={150 + col * 130} y={20 + row * 76} width={124} height={70} rx={8} fill={fill} stroke={stroke} strokeWidth={1.5} />;
            })
          )}
          {["High", "Medium", "Low"].map((t, i) => (
            <text key={t} x={140} y={60 + i * 76} textAnchor="end" fontSize={13} fill={ink}>{t}</text>
          ))}
          {["Low", "Medium", "High"].map((t, i) => (
            <text key={t} x={212 + i * 130} y={268} textAnchor="middle" fontSize={13} fill={ink}>{t}</text>
          ))}
          <text x={30} y={135} fontSize={13} fontWeight={700} fill={muted} transform="rotate(-90 30 135)" textAnchor="middle">Likelihood</text>
          <text x={345} y={292} textAnchor="middle" fontSize={13} fontWeight={700} fill={muted}>Impact</text>
          <text x={472} y={128} textAnchor="middle" fontSize={12} fontWeight={700} fill={ink}>R1 wrong refunds</text>
          <text x={342} y={52} textAnchor="middle" fontSize={12} fontWeight={700} fill={ink}>R2 model retired</text>
          <text x={472} y={204} textAnchor="middle" fontSize={12} fontWeight={700} fill={ink}>unfair results</text>
          <text x={212} y={204} textAnchor="middle" fontSize={12} fill={ink}>slow first reply</text>
        </Svg>
      );
    case "value-metrics-tree":
      return (
        <Svg label={label} viewBox="0 0 640 300">
          <ArrowDef />
          <Box x={170} y={15} w={300} h={66} fill="#dcfce7" stroke="#86efac" label="Business outcome" sub="handling time −20%, same quality" />
          <Box x={30} y={120} w={260} h={66} fill="#dbeafe" stroke="#93c5fd" label="Adoption" sub="drafts used · accepted vs edited" />
          <Box x={350} y={120} w={260} h={66} fill="#fef3c7" stroke="#fcd34d" label="Cost" sub="model · platform · people" />
          <Box x={30} y={222} w={260} h={66} fill="#ede9fe" stroke="#c4b5fd" label="AI quality" sub="eval score · groundedness · safety" />
          <Arrow x1={160} y1={116} x2={250} y2={86} />
          <Arrow x1={480} y1={116} x2={390} y2={86} />
          <Arrow x1={160} y1={218} x2={160} y2={191} />
          <text x={470} y={240} textAnchor="middle" fontSize={13} fill={muted}>ROI = (value − all costs)</text>
          <text x={470} y={260} textAnchor="middle" fontSize={13} fill={muted}>÷ all costs</text>
        </Svg>
      );
    case "use-case-fit":
      return (
        <Svg label={label} viewBox="0 0 640 310">
          {[
            [0, 0, "AI fits well", "drafts, summaries, search", "#dcfce7", "#86efac"],
            [1, 0, "AI assists, person decides", "claims review, contract checks", "#fef3c7", "#fcd34d"],
            [0, 1, "Rule or ordinary code", "totals, fixed approval limits", "#dbeafe", "#93c5fd"],
            [1, 1, "Rules plus people", "audited, high-stakes decisions", "#f1f5f9", "#cbd5e1"],
          ].map(([col, row, title, sub, fill, stroke]) => (
            <g key={title as string}>
              <rect x={110 + (col as number) * 260} y={15 + (row as number) * 125} width={250} height={115} rx={12} fill={fill as string} stroke={stroke as string} strokeWidth={2} />
              <text x={235 + (col as number) * 260} y={66 + (row as number) * 125} textAnchor="middle" fontSize={16} fontWeight={700} fill={ink}>{title as string}</text>
              <text x={235 + (col as number) * 260} y={90 + (row as number) * 125} textAnchor="middle" fontSize={13} fill={muted}>{sub as string}</text>
            </g>
          ))}
          <text x={100} y={75} textAnchor="end" fontSize={13} fill={ink}>Varied,</text>
          <text x={100} y={93} textAnchor="end" fontSize={13} fill={ink}>language-heavy</text>
          <text x={100} y={200} textAnchor="end" fontSize={13} fill={ink}>Structured,</text>
          <text x={100} y={218} textAnchor="end" fontSize={13} fill={ink}>clear rules</text>
          <text x={235} y={285} textAnchor="middle" fontSize={13} fill={ink}>Errors cheap or easy to catch</text>
          <text x={495} y={285} textAnchor="middle" fontSize={13} fill={ink}>Errors costly or hard to catch</text>
          <text x={370} y={305} textAnchor="middle" fontSize={12} fontWeight={700} fill={muted}>cost of a mistake →</text>
        </Svg>
      );
    case "ai-requirement-parts":
      return (
        <Svg label={label} viewBox="0 0 640 300">
          <rect x={235} y={115} width={170} height={70} rx={14} fill="#ede9fe" stroke="#c4b5fd" strokeWidth={2} />
          <text x={320} y={146} textAnchor="middle" fontSize={16} fontWeight={700} fill={ink}>AI requirement</text>
          <text x={320} y={166} textAnchor="middle" fontSize={12} fill={muted}>testable, shared picture</text>
          {[
            [20, 20, "1. Task + users", "what, for whom, where"],
            [420, 20, "2. Examples", "good, bad, escalate"],
            [20, 215, "4. Failure behaviour", "unsure, nothing found, down"],
            [420, 215, "5. Boundaries", "refuse, never show, never do"],
          ].map(([x, y, title, sub]) => (
            <g key={title as string}>
              <Box x={x as number} y={y as number} w={200} h={64} fill="#dbeafe" stroke="#93c5fd" label={title as string} sub={sub as string} />
              <line x1={(x as number) < 300 ? 220 : 420} y1={(y as number) < 100 ? 70 : 230} x2={(x as number) < 300 ? 245 : 395} y2={(y as number) < 100 ? 118 : 182} stroke={muted} strokeWidth={2} />
            </g>
          ))}
          <Box x={235} y={10} w={170} h={64} fill="#fef3c7" stroke="#fcd34d" label="3. Thresholds" sub="measurable targets" />
          <line x1={320} y1={74} x2={320} y2={115} stroke={muted} strokeWidth={2} />
          <text x={320} y={232} textAnchor="middle" fontSize={12} fill={muted}>examples seed the</text>
          <text x={320} y={250} textAnchor="middle" fontSize={12} fill={muted}>evaluation set</text>
        </Svg>
      );
    case "ai-data-kinds":
      return (
        <Svg label={label} viewBox="0 0 640 300">
          <ArrowDef />
          <Box x={20} y={20} w={190} h={66} fill="#dbeafe" stroke="#93c5fd" label="Knowledge" sub="policies, manuals" />
          <Box x={20} y={117} w={190} h={66} fill="#dbeafe" stroke="#93c5fd" label="Context" sub="this ticket, this customer" />
          <Box x={20} y={214} w={190} h={66} fill="#fef3c7" stroke="#fcd34d" label="Examples" sub="known good outputs" />
          <Arrow x1={215} y1={53} x2={300} y2={130} label="retrieved" />
          <Arrow x1={215} y1={150} x2={300} y2={150} />
          <Arrow x1={215} y1={247} x2={300} y2={175} label="evaluate" />
          <Box x={305} y={110} w={150} h={80} fill="#ede9fe" stroke="#c4b5fd" label="AI feature" sub="answers, drafts" />
          <Arrow x1={460} y1={150} x2={510} y2={150} />
          <Box x={515} y={117} w={115} h={66} fill="#f1f5f9" stroke="#cbd5e1" label="Users" sub="accept, edit" />
          <Box x={455} y={230} w={175} h={56} fill="#dcfce7" stroke="#86efac" label="Feedback" sub="improves all of it" />
          <Arrow x1={572} y1={188} x2={560} y2={225} />
          <path d="M 455 258 L 380 258 L 380 195" fill="none" stroke={muted} strokeWidth={2} strokeDasharray="6 5" markerEnd="url(#arrow)" />
        </Svg>
      );
    case "experiment-cycle":
      return (
        <Svg label={label} viewBox="0 0 640 300">
          <ArrowDef />
          <Box x={235} y={10} w={170} h={66} fill="#dbeafe" stroke="#93c5fd" label="Hypothesis" sub="change → expected score" />
          <Box x={450} y={117} w={170} h={66} fill="#ede9fe" stroke="#c4b5fd" label="Try it" sub="time-boxed" />
          <Box x={235} y={224} w={170} h={66} fill="#fef3c7" stroke="#fcd34d" label="Measure" sub="on the evaluation set" />
          <Box x={20} y={117} w={170} h={66} fill="#dcfce7" stroke="#86efac" label="Decide" sub="keep · change · drop" />
          <Arrow x1={410} y1={50} x2={500} y2={112} />
          <Arrow x1={530} y1={188} x2={410} y2={252} />
          <Arrow x1={230} y1={252} x2={110} y2={188} />
          <Arrow x1={110} y1={112} x2={230} y2={50} />
          <text x={320} y={146} textAnchor="middle" fontSize={14} fontWeight={700} fill={ink}>days, not months</text>
          <text x={320} y={166} textAnchor="middle" fontSize={12} fill={muted}>every cycle teaches something</text>
        </Svg>
      );
    case "ceremony-ai-map":
      return (
        <Svg label={label} viewBox="0 0 640 300">
          <text x={210} y={24} textAnchor="middle" fontSize={13} fontWeight={700} fill={muted}>AI before</text>
          <text x={380} y={24} textAnchor="middle" fontSize={13} fontWeight={700} fill={muted}>during: people</text>
          <text x={545} y={24} textAnchor="middle" fontSize={13} fontWeight={700} fill={muted}>AI after</text>
          {[
            ["Refinement", "draft criteria, gaps", "team discusses", "updated stories"],
            ["Planning", "backlog summary", "team estimates", "task breakdown"],
            ["Stand-up", "board summary", "people talk", "—"],
            ["Review", "release notes", "demo + feedback", "feedback themes"],
            ["Retro", "group anonymous notes", "safe conversation", "track actions"],
          ].map(([name, before, during, after], i) => (
            <g key={name}>
              <text x={100} y={60 + i * 50} textAnchor="end" fontSize={14} fontWeight={700} fill={ink}>{name}</text>
              <rect x={115} y={40 + i * 50} width={190} height={34} rx={8} fill="#dbeafe" stroke="#93c5fd" strokeWidth={1.5} />
              <text x={210} y={62 + i * 50} textAnchor="middle" fontSize={12} fill={ink}>{before}</text>
              <rect x={310} y={40 + i * 50} width={140} height={34} rx={8} fill="#dcfce7" stroke="#86efac" strokeWidth={1.5} />
              <text x={380} y={62 + i * 50} textAnchor="middle" fontSize={12} fontWeight={700} fill={ink}>{during}</text>
              <rect x={455} y={40 + i * 50} width={180} height={34} rx={8} fill="#dbeafe" stroke="#93c5fd" strokeWidth={1.5} />
              <text x={545} y={62 + i * 50} textAnchor="middle" fontSize={12} fill={ink}>{after}</text>
            </g>
          ))}
          <text x={380} y={296} textAnchor="middle" fontSize={12} fill={muted}>green = human conversation and decisions</text>
        </Svg>
      );
    case "capstone-flow":
      return (
        <Svg label={label} viewBox="0 0 640 230">
          <ArrowDef />
          {[
            ["Real problem", "2-sentence statement", "#dbeafe", "#93c5fd"],
            ["Build small", "about one week", "#ede9fe", "#c4b5fd"],
            ["Measure", "realistic cases + failures", "#fef3c7", "#fcd34d"],
            ["Write up", "results + limitations", "#dcfce7", "#86efac"],
          ].map(([title, sub, fill, stroke], i) => (
            <g key={title}>
              <Box x={10 + i * 158} y={40} w={145} h={78} fill={fill} stroke={stroke} label={title} sub={sub} />
              {i < 3 && <Arrow x1={157 + i * 158} y1={79} x2={166 + i * 158} y2={79} />}
            </g>
          ))}
          <path d="M 398 122 C 398 175, 240 175, 240 126" fill="none" stroke={muted} strokeWidth={2} strokeDasharray="6 5" markerEnd="url(#arrow)" />
          <text x={320} y={185} textAnchor="middle" fontSize={12} fill={muted}>improve once or twice</text>
          <text x={320} y={218} textAnchor="middle" fontSize={13} fontWeight={700} fill={ink}>Result: evidence you can show a manager or employer</text>
        </Svg>
      );
    case "career-bridge":
      return (
        <Svg label={label} viewBox="0 0 640 260">
          <ArrowDef />
          <Box x={15} y={80} w={165} h={90} fill="#f1f5f9" stroke="#cbd5e1" label="Your role today" sub="dev, QA, BA, lead, PM, SM" />
          <path d="M 190 160 Q 315 45 425 148" fill="none" stroke="#c4b5fd" strokeWidth={14} strokeLinecap="round" />
          <text x={320} y={48} textAnchor="middle" fontSize={14} fontWeight={700} fill={ink}>+ AI skills (this course)</text>
          <text x={320} y={68} textAnchor="middle" fontSize={12} fill={muted}>+ capstone and portfolio evidence</text>
          <Arrow x1={432} y1={153} x2={455} y2={162} />
          <Box x={460} y={80} w={165} h={90} fill="#dcfce7" stroke="#86efac" label="Your AI role" sub="engineer, architect…" />
          <text x={97} y={200} textAnchor="middle" fontSize={12} fill={muted}>existing expertise</text>
          <text x={542} y={200} textAnchor="middle" fontSize={12} fill={muted}>expertise + AI</text>
          <text x={320} y={240} textAnchor="middle" fontSize={13} fill={muted}>90-day plan · keep learning the fundamentals</text>
        </Svg>
      );
    case "ai-toolkit-layers":
      return (
        <Svg label={label} viewBox="0 0 640 330">
          {[
            ["Quality & operations", "promptfoo · Ragas · Langfuse · LangSmith · vLLM", "#dcfce7", "#86efac"],
            ["Agents & tools", "LangGraph · CrewAI · Agent SDKs · Google ADK · MCP", "#ede9fe", "#c4b5fd"],
            ["Model access", "Provider SDKs · Bedrock · Microsoft Foundry · Vertex AI · Ollama", "#fef3c7", "#fcd34d"],
            ["Models", "GPT · Claude · Gemini · Llama · Mistral · Qwen · DeepSeek", "#f1f5f9", "#cbd5e1"],
          ].map(([title, tools, fill, stroke], i) => {
            const y = [10, 72, 196, 258][i];
            return (
              <g key={title}>
                <rect x={10} y={y} width={620} height={54} rx={10} fill={fill} stroke={stroke} strokeWidth={1.5} />
                <text x={26} y={y + 23} fontSize={14} fontWeight={700} fill={ink}>{title}</text>
                <text x={26} y={y + 43} fontSize={12} fill={muted}>{tools}</text>
              </g>
            );
          })}
          <rect x={10} y={134} width={305} height={54} rx={10} fill="#dbeafe" stroke="#93c5fd" strokeWidth={1.5} />
          <text x={26} y={157} fontSize={14} fontWeight={700} fill={ink}>App frameworks</text>
          <text x={26} y={177} fontSize={12} fill={muted}>LangChain · LlamaIndex · AI SDK · DSPy</text>
          <rect x={325} y={134} width={305} height={54} rx={10} fill="#dbeafe" stroke="#93c5fd" strokeWidth={1.5} />
          <text x={341} y={157} fontSize={14} fontWeight={700} fill={ink}>Data & retrieval</text>
          <text x={341} y={177} fontSize={12} fill={muted}>Chroma · pgvector · Pinecone · Qdrant</text>
          <text x={320} y={326} textAnchor="middle" fontSize={12} fill={muted}>Your application sits on top, using one tool (or none) from each layer</text>
        </Svg>
      );
    case "framework-chooser":
      return (
        <Svg label={label} viewBox="0 0 640 260">
          <ArrowDef />
          <Box x={200} y={10} w={240} h={52} fill="#ede9fe" stroke="#c4b5fd" label="What are you building?" />
          {[
            ["1–2 model calls", "Provider SDK"],
            ["Q&A over docs", "LlamaIndex"],
            ["Many integrations", "LangChain"],
            ["JS web app", "Vercel AI SDK"],
            ["Multi-step agents", "Agent framework"],
          ].map(([need, tool], i) => {
            const cx = 66 + i * 127;
            return (
              <g key={tool}>
                <Arrow x1={320} y1={66} x2={cx} y2={118} />
                <text x={cx} y={140} textAnchor="middle" fontSize={12} fill={muted}>{need}</text>
                <rect x={cx - 58} y={152} width={116} height={50} rx={10} fill="#dbeafe" stroke="#93c5fd" strokeWidth={1.5} />
                <text x={cx} y={182} textAnchor="middle" fontSize={13} fontWeight={700} fill={ink}>{tool}</text>
              </g>
            );
          })}
          <text x={320} y={240} textAnchor="middle" fontSize={12} fill={muted}>Simple features need no framework; add one when it solves a real problem</text>
        </Svg>
      );
    case "model-tiers":
      return (
        <Svg label={label} viewBox="0 0 640 300">
          <ArrowDef />
          <line x1={70} y1={250} x2={610} y2={250} stroke={muted} strokeWidth={2} markerEnd="url(#arrow)" />
          <line x1={70} y1={250} x2={70} y2={20} stroke={muted} strokeWidth={2} markerEnd="url(#arrow)" />
          <text x={340} y={280} textAnchor="middle" fontSize={13} fontWeight={700} fill={muted}>Cost and response time →</text>
          <text x={30} y={140} textAnchor="middle" fontSize={13} fontWeight={700} fill={muted} transform="rotate(-90 30 140)">Capability →</text>
          {[
            [140, 195, "Small / fast", "Haiku · Flash-Lite · mini GPTs", "#dcfce7", "#86efac"],
            [320, 130, "Mid tier", "Sonnet · Flash · mid GPTs", "#dbeafe", "#93c5fd"],
            [500, 60, "Top tier / reasoning", "Opus · Gemini Pro · top GPTs", "#ede9fe", "#c4b5fd"],
          ].map(([x, y, title, sub, fill, stroke]) => (
            <g key={title as string}>
              <rect x={(x as number) - 95} y={(y as number) - 26} width={190} height={56} rx={12} fill={fill as string} stroke={stroke as string} strokeWidth={2} />
              <text x={x as number} y={(y as number) - 4} textAnchor="middle" fontSize={14} fontWeight={700} fill={ink}>{title as string}</text>
              <text x={x as number} y={(y as number) + 16} textAnchor="middle" fontSize={12} fill={muted}>{sub as string}</text>
            </g>
          ))}
          <text x={520} y={210} textAnchor="middle" fontSize={12} fill={muted}>Open-weight models (Llama, Qwen,</text>
          <text x={520} y={228} textAnchor="middle" fontSize={12} fill={muted}>Mistral, Gemma) come in all sizes</text>
        </Svg>
      );
    case "ml-framework-picker":
      return (
        <Svg label={label} viewBox="0 0 640 290">
          <ArrowDef />
          <Box x={210} y={10} w={220} h={52} fill="#ede9fe" stroke="#c4b5fd" label="What is your data?" />
          {[
            ["Tables of numbers", "scikit-learn", "XGBoost, LightGBM", "#dcfce7", "#86efac"],
            ["Text, images, audio", "Hugging Face", "pre-trained models", "#dbeafe", "#93c5fd"],
            ["Custom neural nets", "PyTorch", "TensorFlow / Keras", "#fef3c7", "#fcd34d"],
            ["Writing & chat", "LLM API", "no training needed", "#f1f5f9", "#cbd5e1"],
          ].map(([need, tool, alt, fill, stroke], i) => {
            const cx = 80 + i * 160;
            return (
              <g key={tool}>
                <Arrow x1={320} y1={66} x2={cx} y2={116} />
                <text x={cx} y={138} textAnchor="middle" fontSize={12} fill={muted}>{need}</text>
                <rect x={cx - 72} y={150} width={144} height={66} rx={12} fill={fill} stroke={stroke} strokeWidth={1.5} />
                <text x={cx} y={178} textAnchor="middle" fontSize={15} fontWeight={700} fill={ink}>{tool}</text>
                <text x={cx} y={200} textAnchor="middle" fontSize={12} fill={muted}>{alt}</text>
              </g>
            );
          })}
          <text x={320} y={262} textAnchor="middle" fontSize={12} fill={muted}>Start with the simplest tool that fits your data and task</text>
        </Svg>
      );
    case "agent-framework-map":
      return (
        <Svg label={label} viewBox="0 0 640 300">
          <ArrowDef />
          <line x1={40} y1={40} x2={600} y2={40} stroke={muted} strokeWidth={2} markerEnd="url(#arrow)" markerStart="url(#arrow)" />
          <text x={40} y={26} fontSize={13} fontWeight={700} fill={muted}>More control</text>
          <text x={600} y={26} textAnchor="end" fontSize={13} fontWeight={700} fill={muted}>More autonomy</text>
          {[
            [110, "LangGraph", "graphs, approvals"],
            [320, "Agent SDKs", "OpenAI · Claude · Google ADK"],
            [320, "Microsoft Agent Framework", ".NET / Python"],
            [530, "CrewAI", "role-based teams"],
          ].map(([x, title, sub], i) => (
            <g key={title as string}>
              <rect x={(x as number) - 95} y={i === 2 ? 130 : 62} width={190} height={56} rx={12} fill="#ede9fe" stroke="#c4b5fd" strokeWidth={1.5} />
              <text x={x as number} y={(i === 2 ? 130 : 62) + 24} textAnchor="middle" fontSize={14} fontWeight={700} fill={ink}>{title as string}</text>
              <text x={x as number} y={(i === 2 ? 130 : 62) + 43} textAnchor="middle" fontSize={12} fill={muted}>{sub as string}</text>
            </g>
          ))}
          <rect x={40} y={214} width={560} height={66} rx={12} fill="#dcfce7" stroke="#86efac" strokeWidth={2} />
          <text x={320} y={240} textAnchor="middle" fontSize={15} fontWeight={700} fill={ink}>MCP servers: tools and data shared by all</text>
          <text x={320} y={262} textAnchor="middle" fontSize={12} fill={muted}>order status · files · calendar · databases · company APIs</text>
          {[110, 320, 530].map((x) => (
            <line key={x} x1={x} y1={x === 320 ? 190 : 122} x2={x} y2={210} stroke={muted} strokeWidth={2} strokeDasharray="5 4" />
          ))}
        </Svg>
      );
    case "rag-production-stack":
      return (
        <Svg label={label} viewBox="0 0 640 290">
          <ArrowDef />
          {[
            ["Documents", "PDFs, pages", "#f1f5f9", "#cbd5e1"],
            ["Embedding model", "text → vectors", "#fef3c7", "#fcd34d"],
            ["Vector database", "Chroma · pgvector", "#dbeafe", "#93c5fd"],
            ["LLM", "API · Ollama · vLLM", "#ede9fe", "#c4b5fd"],
          ].map(([title, sub, fill, stroke], i) => (
            <g key={title}>
              <Box x={10 + i * 158} y={30} w={145} h={70} fill={fill} stroke={stroke} label={title} sub={sub} />
              {i < 3 && <Arrow x1={157 + i * 158} y1={65} x2={166 + i * 158} y2={65} />}
            </g>
          ))}
          <Arrow x1={556} y1={104} x2={556} y2={136} />
          <Box x={470} y={140} w={160} h={56} fill="#dcfce7" stroke="#86efac" label="Answer + sources" />
          <rect x={10} y={222} width={300} height={56} rx={12} fill="#ffffff" stroke="#c4b5fd" strokeWidth={2} strokeDasharray="6 4" />
          <text x={160} y={246} textAnchor="middle" fontSize={14} fontWeight={700} fill={ink}>Evaluation</text>
          <text x={160} y={266} textAnchor="middle" fontSize={12} fill={muted}>promptfoo · Ragas · DeepEval</text>
          <rect x={330} y={222} width={300} height={56} rx={12} fill="#ffffff" stroke="#c4b5fd" strokeWidth={2} strokeDasharray="6 4" />
          <text x={480} y={246} textAnchor="middle" fontSize={14} fontWeight={700} fill={ink}>Observability</text>
          <text x={480} y={266} textAnchor="middle" fontSize={12} fill={muted}>Langfuse · LangSmith · Phoenix</text>
          <text x={240} y={170} textAnchor="middle" fontSize={12} fill={muted}>Evaluation and tracing watch every step</text>
        </Svg>
      );
    case "data-traffic-light":
      return (
        <Svg label={label} viewBox="0 0 640 250">
          {[
            { x: 20, fill: "#dcfce7", stroke: "#22c55e", title: "Green: public", rule: "Any reputable AI tool" },
            { x: 230, fill: "#fef3c7", stroke: "#f59e0b", title: "Amber: internal", rule: "Company-approved tools only" },
            { x: 440, fill: "#fee2e2", stroke: "#ef4444", title: "Red: confidential", rule: "Keep out unless approved" },
          ].map((c) => (
            <g key={c.title}>
              <circle cx={c.x + 90} cy={80} r={44} fill={c.stroke} opacity={0.9} />
              <rect x={c.x} y={140} width={180} height={90} rx={14} fill={c.fill} stroke={c.stroke} strokeWidth={2} />
              <text x={c.x + 90} y={176} textAnchor="middle" fontSize={16} fontWeight={700} fill={ink}>{c.title}</text>
              <text x={c.x + 90} y={204} textAnchor="middle" fontSize={13} fill={ink}>{c.rule}</text>
            </g>
          ))}
        </Svg>
      );
  }
}
