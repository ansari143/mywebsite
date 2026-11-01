import { createQuestion as q } from "@/data/questionHelpers";
import type { Lesson } from "@/data/aiCourse/types";

export const advancedPrompting: Lesson = {
  slug: "advanced-prompting",
  title: "Advanced prompting and structured output",
  summary:
    "Break big jobs into a chain of small prompts, get JSON and tables other tools can use, write reusable prompt templates, and make prompts that work across hundreds of inputs, not just one.",
  minutes: 16,
  objectives: [
    "Split a complex task into a reliable chain of smaller prompts",
    "Ask for structured output, such as JSON, that software or spreadsheets can use directly",
    "Turn a good prompt into a reusable template and test it on many inputs",
  ],
  blocks: [
    { type: "h2", id: "from-chat-to-system", text: "From one good chat to something you can rely on" },
    {
      type: "p",
      text: "Lesson 5 taught you to write a clear prompt for one task. At work you often need more: the same task done well for every ticket, every document or every customer message, sometimes as part of a tool your team built. A prompt that works once in a chat is not yet reliable. This lesson covers the techniques teams use to make AI work repeatably.",
    },

    { type: "h2", id: "chaining", text: "Prompt chaining: one job, several small steps" },
    {
      type: "p",
      text: "Asking a model to do five things in one prompt, such as read, analyse, decide, format and translate, increases the chance it skips or muddles a step. **Prompt chaining** splits the job into a sequence of smaller prompts, where the output of one becomes the input of the next. Each step is simpler, easier to check and easier to improve on its own.",
    },
    { type: "diagram", id: "prompt-chain", caption: "A chain of three focused prompts. You can check or correct the output between steps, and improve one step without touching the others." },
    {
      type: "example",
      title: "Customer feedback, as a chain",
      input: "Step 1 (extract): From this review, list each separate complaint or compliment as a short phrase.\nStep 2 (classify): For each phrase, label the product area (delivery, quality, price, support) and sentiment (positive or negative).\nStep 3 (summarise): From these labelled items for 200 reviews, write a one-page summary for the product team with the top three issues and their counts.",
      output: "Each step does one thing. If labels are wrong, you fix step 2 only. Counting happens on clean labels instead of raw text, so the numbers are more trustworthy.",
    },

    { type: "h2", id: "structured-output", text: "Structured output: answers software can use" },
    {
      type: "p",
      text: "Free text is great for people to read but hard for software to use. When the answer goes into a spreadsheet, a database, a ticket or another program, ask for a fixed structure: a table with named columns, CSV or, most often, **JSON** (a simple text format of names and values that almost every tool understands).",
    },
    {
      type: "example",
      title: "Asking for JSON",
      input: "Read the support email below and return only JSON in exactly this shape:\n{\"category\": \"billing\" | \"technical\" | \"account\" | \"other\", \"urgency\": \"low\" | \"medium\" | \"high\", \"summary\": string (max 20 words), \"needs_human\": true | false}\nIf a value is unclear, use \"other\" or false. Do not add any text outside the JSON.\n\n<email>...</email>",
      output: "{\"category\": \"billing\", \"urgency\": \"high\", \"summary\": \"Customer charged twice for March subscription and wants refund\", \"needs_human\": true}",
      note: "Listing the allowed values for each field makes results consistent. Many AI platforms can also enforce a JSON schema so the model cannot return the wrong shape.",
    },
    {
      type: "callout",
      tone: "tip",
      title: "Always validate structured output",
      text: "Even with clear instructions, a model can occasionally return invalid JSON or a value outside your list. Software that uses the output should check it and retry or flag it, rather than trusting it blindly.",
    },

    { type: "h2", id: "templates", text: "Reusable prompt templates" },
    {
      type: "p",
      text: "When a prompt works, turn it into a **template**: fixed instructions with clearly marked slots for the parts that change, such as `{{user_story}}` or `{{release_notes}}`. Templates make results consistent across a team, and they are how prompts are stored inside AI-powered applications. Keep templates in a shared place, give them owners and version numbers, and record what changed and why.",
    },
    {
      type: "table",
      headers: ["Part of a template", "Example"],
      rows: [
        ["Stable instructions", "You are a QA analyst. Write test cases for the user story below…"],
        ["Variables", "{{user_story}}, {{acceptance_criteria}}, {{platform}}"],
        ["Output format", "Return a table: ID, scenario, steps, expected result"],
        ["Guard rails", "If the story is unclear, list questions instead of guessing"],
      ],
    },

    { type: "h2", id: "robustness", text: "Making prompts robust" },
    {
      type: "list",
      items: [
        "**Test on many inputs, not one.** Collect 20 to 50 real examples, including messy, short, long and unusual ones, and check the results for all of them.",
        "**Show what not to do.** A short negative example (\"Do not write: …\") often fixes a recurring mistake.",
        "**Give an escape route.** Tell the model what to return when the input doesn't fit, such as \"unknown\" or a question back, so it doesn't invent an answer.",
        "**Ask for a self-check on important work.** After the draft, ask the model to check it against your requirements and list any gaps, then review that list yourself.",
        "**Change one thing at a time** and re-run your examples, so you know what actually helped.",
      ],
    },
    {
      type: "callout",
      tone: "idea",
      title: "System prompts",
      text: "AI applications usually have a system prompt: standing instructions, such as tone, rules and format, that apply to every message. In tools such as custom assistants or projects, you can write your own. Put stable rules there, and the task-specific details in each message.",
    },

    { type: "h2", id: "for-your-role", text: "What this means for your role" },
    {
      type: "roles",
      notes: {
        dev: "Store prompts as versioned templates in code, ask for JSON with a schema, validate every response, and add automated tests that run your prompt set on each change.",
        qa: "A prompt is now part of the product. Build a fixed set of test inputs for each template and re-run it whenever the prompt or model changes, comparing results side by side.",
        ba: "Specify AI outputs as structures: fields, allowed values and what happens when information is missing. This is far easier to test than \"a good summary\".",
        lead: "Treat prompts like configuration: owned, reviewed, versioned and rolled back when needed. Prefer chains of simple steps over one giant prompt for anything important.",
        pm: "Ask how a prompt was tested, on how many examples, and what the failure rate was, before a team relies on it in a process customers see.",
        sm: "Create a shared, owned prompt library for the team, and review useful additions in retrospectives so good practice spreads.",
      },
    },
    {
      type: "try",
      title: "Try it: build a two-step chain with JSON",
      steps: [
        "Take five real items from your work, such as tickets, emails or user stories (with personal data removed).",
        "Step 1: ask the AI to return JSON for each one with three fields you choose, listing allowed values.",
        "Step 2: paste the five JSON results back and ask for a short summary table. Note where the JSON was wrong and improve step 1.",
      ],
    },
  ],
  takeaways: [
    "Prompt chains split big jobs into small, checkable steps.",
    "Ask for structured output with allowed values, and always validate it.",
    "Turn working prompts into versioned, shared templates with clear variables.",
    "Robust prompts are tested on many real inputs, include an escape route, and change one thing at a time.",
  ],
  glossary: [
    { term: "Prompt chaining", definition: "Splitting a task into a sequence of prompts where each step's output feeds the next." },
    { term: "JSON", definition: "A simple text format of names and values that software can read reliably." },
    { term: "Prompt template", definition: "A reusable prompt with fixed instructions and variable slots." },
    { term: "System prompt", definition: "Standing instructions that apply to every message in an AI application or conversation." },
  ],
  quiz: [
    q("aic-7-1", "Why split a complex task into a prompt chain?", ["Each step is simpler, easier to check and easier to improve", "It always uses fewer tokens", "Models cannot read long prompts", "It makes answers more creative"], "A", "Chaining isolates each step so problems can be found and fixed in one place.", "chaining", "easy"),
    q("aic-7-2", "What is the main reason to ask for JSON output?", ["So software or spreadsheets can use the answer reliably", "JSON answers are always correct", "Models write better English in JSON", "It hides the answer from users"], "A", "Structured output can be read and checked automatically by other tools.", "structured output", "easy"),
    q("aic-7-3", "What should software do with an AI's JSON output?", ["Validate it and retry or flag it if it's invalid", "Trust it, since the prompt asked for JSON", "Convert it to free text", "Delete fields it doesn't recognise without telling anyone"], "A", "Models occasionally return invalid structures, so outputs must be checked.", "validation", "medium"),
    q("aic-7-4", "How should you check a new prompt template is reliable?", ["Run it on 20 to 50 varied real examples and review all results", "Try it once and use it if it looks good", "Ask the model whether the prompt is good", "Make it longer"], "A", "Reliability only shows up across many varied inputs.", "robustness", "medium"),
    q("aic-7-5", "What is an \"escape route\" in a prompt?", ["Telling the model what to return when the input doesn't fit, such as unknown", "A link to cancel the request", "A shorter version of the prompt", "Using high temperature"], "A", "An escape route stops the model inventing an answer when it can't do the task properly.", "robustness", "easy"),
  ],
  related: [
    { href: "/practice-tests/ai-skills/prompt-engineering-practice-test", label: "Prompt engineering practice test" },
    { href: "/blog/prompt-engineering-career-guide", label: "Prompt engineering career guide" },
  ],
};
