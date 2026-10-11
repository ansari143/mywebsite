import { tests } from "@/data/tests";
import ResultClient from "./ResultClient";

export default function ResultPage() {
  // Only pass summaries; the full question bank stays on the server.
  const summaries = tests.map(({ slug, title, icon, summary }) => ({ slug, title, icon, summary }));
  return <ResultClient tests={summaries} />;
}
