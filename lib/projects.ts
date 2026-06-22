/**
 * Flagship project data. Stacks are the real tooling per project.
 * `repo` / `demo` are left null while projects are in progress; the card
 * renders a "Building" state instead of dead links until a URL exists.
 */
export type ProjectStatus = "building" | "live";

export interface Project {
  id: string;
  name: string;
  status: ProjectStatus;
  problem: string;
  built: string;
  stack: string[];
  repo: string | null;
  demo: string | null;
}

export const projects: Project[] = [
  {
    id: "schemacheck",
    name: "schemacheck",
    status: "building",
    problem:
      "LLMs are increasingly asked to return structured JSON, but they fail silently with malformed or schema-violating output, and teams have no rigorous way to measure how often.",
    built:
      "An evaluation harness that stress-tests structured-output reliability across models and prompts, quantifies failure rates against a schema, and benchmarks repair strategies to see which actually recover valid output.",
    stack: [
      "Python",
      "OpenAI API",
      "Anthropic API",
      "Pydantic",
      "pytest",
      "JSON Schema",
    ],
    repo: null,
    demo: null,
  },
  {
    id: "code-reviewer",
    name: "AI-Assisted Code Reviewer",
    status: "building",
    problem:
      "AI code generators introduce a recurring class of mistakes, from hallucinated APIs to subtle off-by-one and type errors, that generic linters miss.",
    built:
      "A reviewer that targets the specific error patterns AI generators commonly produce, parsing the syntax tree to flag them with context before they reach a human reviewer.",
    stack: [
      "Python",
      "TypeScript",
      "Anthropic API",
      "AST parsing",
      "GitHub Actions",
    ],
    repo: null,
    demo: null,
  },
  {
    id: "genomics-rag",
    name: "Genomics-RAG",
    status: "building",
    problem:
      "General-purpose LLMs lack the specialized cancer-genomics knowledge needed for trustworthy answers, and naive retrieval over dense biomedical literature returns plausible but wrong context.",
    built:
      "A retrieval-augmented system grounded in Rana Lab cancer-genomics domain knowledge, with a deliberate evaluation design to measure answer faithfulness, plus a deployable interface.",
    stack: [
      "Python",
      "LangChain",
      "ChromaDB",
      "Anthropic API",
      "FastAPI",
      "DESeq2 data from UCSD Rana Lab",
    ],
    repo: null,
    demo: null,
  },
];
