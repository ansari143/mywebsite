import { createQuestion as q } from "@/data/questionHelpers";
import type { Lesson } from "@/data/aiCourse/types";

export const embeddingsAndSemanticSearch: Lesson = {
  slug: "embeddings-and-semantic-search",
  title: "Embeddings and semantic search",
  summary:
    "How AI turns text into lists of numbers that capture meaning, why that lets search find \"reset my password\" when the document says \"forgotten login\", and where embeddings are used in real products.",
  minutes: 14,
  objectives: [
    "Explain what an embedding is using a simple map analogy",
    "Compare keyword search with semantic search and know when each is better",
    "Recognise everyday uses of embeddings: search, duplicates, recommendations and grouping",
  ],
  blocks: [
    { type: "h2", id: "problem", text: "The problem with keywords" },
    {
      type: "p",
      text: "Traditional search matches words. Search a help centre for \"can't sign in\" and you may miss the article titled \"Recovering a forgotten password\", because they share no words. People use different words for the same idea, so keyword search often fails exactly when people need help most.",
    },
    {
      type: "p",
      text: "Modern AI products solve this with **embeddings**: a way of turning any piece of text into a list of numbers that represents its meaning. Texts with similar meanings get similar numbers, even if they use completely different words.",
    },

    { type: "h2", id: "map-of-meaning", text: "A map of meaning" },
    {
      type: "p",
      text: "Imagine a huge map where every sentence has a location. Sentences about passwords and logins sit in one neighbourhood; sentences about refunds and invoices sit in another; sentences about holidays are far away. An embedding is simply the coordinates of a piece of text on that map. Real embeddings have hundreds or thousands of coordinates instead of two, but the idea is the same: **close together means similar in meaning**.",
    },
    { type: "diagram", id: "embedding-space", caption: "A simplified two-dimensional picture. Texts about the same topic land near each other, so the nearest neighbours of a question are the most relevant texts." },
    {
      type: "callout",
      tone: "analogy",
      title: "Like a well-organised library",
      text: "A good library shelves books by subject, not by the words in their titles. Embeddings do the same for text: they put each piece where its meaning belongs, so finding related items means looking at what is nearby.",
    },

    { type: "h2", id: "semantic-search", text: "How semantic search works" },
    {
      type: "list",
      ordered: true,
      items: [
        "**Prepare**: split your documents into passages and create an embedding for each one using an embedding model. Store the passages and their embeddings in a database built for this, often called a **vector database**.",
        "**Search**: when someone asks a question, create an embedding for the question.",
        "**Match**: find the stored passages whose embeddings are closest to the question's embedding. These are the most similar in meaning.",
        "**Show or use**: display them as search results, or pass them to a language model to answer the question (that is RAG, the next lesson).",
      ],
    },
    {
      type: "table",
      headers: ["", "Keyword search", "Semantic search"],
      rows: [
        ["Matches", "Exact words", "Meaning"],
        ["Strong at", "Codes, names, error numbers, exact phrases", "Natural questions, different wording, other languages"],
        ["Weak at", "Synonyms and paraphrases", "Exact identifiers such as an order number or error code"],
        ["Typical use", "Find ERR-4032 in logs", "\"Why can't my customer log in?\""],
      ],
    },
    {
      type: "callout",
      tone: "tip",
      title: "Best of both: hybrid search",
      text: "Many production systems combine both methods, called hybrid search, so a query like \"error 4032 when paying\" matches the exact code and the general meaning at the same time.",
    },

    { type: "h2", id: "uses", text: "Where embeddings are used" },
    {
      type: "list",
      items: [
        "**Search** across help centres, wikis, policies and code by meaning.",
        "**Finding duplicates**: spot bug reports or tickets that describe the same problem in different words.",
        "**Recommendations**: suggest articles, products or courses similar to what someone just viewed.",
        "**Grouping**: cluster thousands of survey comments or reviews into themes without reading them all first.",
        "**Routing**: send an incoming request to the team whose past requests it most resembles.",
      ],
    },
    {
      type: "example",
      title: "Duplicate bug detection",
      input: "New report: \"App freezes when I upload a large photo on Android.\"",
      output: "Closest existing reports by meaning:\n1. \"Crash on image upload over 10 MB (Android 14)\": very similar\n2. \"Upload spinner never stops for big pictures\": similar\n3. \"Dark mode colours wrong on settings page\": not similar",
      note: "None of the top matches share the exact word \"freezes\", but the meaning matches. A tester can link duplicates in seconds.",
    },

    { type: "h2", id: "limits", text: "Limits to know" },
    {
      type: "list",
      items: [
        "**Similar is not the same as correct.** The closest passage can still be out of date or wrong.",
        "**Passage size matters.** Very long passages blur several topics together; very short ones lose context. Teams test different sizes.",
        "**Embeddings reflect their training.** Specialist jargon or rare languages may be placed less accurately. Test with your own content.",
        "**Keep them up to date.** When documents change, their embeddings must be recreated, or search returns stale text.",
      ],
    },

    { type: "h2", id: "for-your-role", text: "What this means for your role" },
    {
      type: "roles",
      notes: {
        dev: "You'll call an embedding model, store vectors and query by similarity. Choose passage size and overlap carefully, and consider hybrid search when exact identifiers matter.",
        qa: "Test search with paraphrases, typos, other languages and exact codes. Measure whether the right passage appears in the top few results for a set of known questions.",
        ba: "Write search requirements as example questions with the documents that should come back. Those examples become the test set.",
        lead: "Decide where embeddings are stored, how they are refreshed when content changes, and who can see which documents, because search must respect permissions.",
        pm: "Plan time for preparing and cleaning content. Semantic search is only as good as the documents behind it.",
        sm: "Duplicate detection and grouping can save the team hours in backlog refinement. Suggest a small trial on old tickets.",
      },
    },
    {
      type: "try",
      title: "Try it: keyword versus meaning",
      steps: [
        "Pick a question your customers or colleagues ask, and write it three different ways using different words.",
        "Search your company wiki or help centre with each version and note whether the right page appears.",
        "Then ask an AI assistant to rewrite your question into five alternative phrasings. Notice how many ways people express one need, which is the problem semantic search solves.",
      ],
    },
  ],
  takeaways: [
    "An embedding is a list of numbers representing the meaning of text, like coordinates on a map of meaning.",
    "Semantic search finds text by meaning; keyword search finds exact words. Hybrid search uses both.",
    "Embeddings power search, duplicate detection, recommendations, grouping and routing.",
    "Similar is not the same as correct: content quality, passage size and freshness still matter.",
  ],
  glossary: [
    { term: "Embedding", definition: "A list of numbers that represents the meaning of a piece of text (or an image)." },
    { term: "Semantic search", definition: "Search that matches by meaning rather than exact words." },
    { term: "Vector database", definition: "A database designed to store embeddings and quickly find the closest ones." },
    { term: "Hybrid search", definition: "Combining keyword and semantic search in one query." },
  ],
  quiz: [
    q("aic-8-1", "What is an embedding?", ["A list of numbers that represents the meaning of text", "A summary written by AI", "A keyword index", "An encrypted copy of a document"], "A", "Embeddings place text in a space where similar meanings are close together.", "embeddings", "easy"),
    q("aic-8-2", "Semantic search can match \"can't sign in\" to an article titled \"Recovering a forgotten password\" because:", ["Their embeddings are close in meaning", "They share the same keywords", "The article is very popular", "The search ignores titles"], "A", "Semantic search compares meaning, not exact words.", "semantic search", "easy"),
    q("aic-8-3", "Which search is usually better for finding the exact error code ERR-4032?", ["Keyword search (or hybrid search)", "Pure semantic search", "Random sampling", "Asking an LLM from memory"], "A", "Exact identifiers are where keyword matching is strongest; hybrid search combines both.", "comparison", "medium"),
    q("aic-8-4", "A tester wants to find bug reports describing the same problem in different words. What helps most?", ["Comparing embeddings to find similar reports", "Sorting reports by date", "Searching for exact titles", "Increasing temperature"], "A", "Duplicate detection by meaning is a classic use of embeddings.", "uses", "easy"),
    q("aic-8-5", "Documents were updated last week but search still returns old text. What is the likely cause?", ["Embeddings were not recreated for the changed documents", "The question was too short", "Embeddings never change", "Semantic search cannot read new text"], "A", "When content changes, its embeddings must be refreshed.", "limits", "medium"),
  ],
  related: [{ href: "/practice-tests/ai-skills", label: "AI Skills practice tests: LLMs, tokens and embeddings" }],
};
