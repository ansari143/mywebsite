export type ResourceProvider = "Udemy" | "LinkedIn Learning";

export type RoadmapResource = {
  title: string;
  provider: ResourceProvider;
  level: "Beginner" | "Intermediate" | "Advanced";
  url: string;
};

export type RoadmapStep = {
  step: number;
  phase: string;
  skillArea: string;
  whatYouLearn: string;
  whyItMatters: string;
  recommendedResource: string;
};

export type Certification = {
  name: string;
  description: string;
};

export type SkillLevel = {
  label: "Beginner" | "Intermediate" | "Advanced";
  percentage: number;
  estimatedDuration: string;
};

export type CareerRoadmap = {
  id: string;
  category: "Engineering" | "Quality" | "Operations" | "Management" | "Analysis" | "Product";
  currentRole: string;
  futureRole: string;
  careerOverview: string;
  skillsNeeded: string[];
  learningTimeline: string;
  toolsUsed: string[];
  recommendedCertifications: Certification[];
  skillLevels: SkillLevel[];
  practiceProjects: string[];
  roadmapSteps: RoadmapStep[];
  resources: Record<ResourceProvider, RoadmapResource[]>;
};

const roleResources: Record<string, Record<ResourceProvider, RoadmapResource[]>> = {
  "ai-engineer": {
    Udemy: [
      { title: "Full Stack Generative and Agentic AI with Python", provider: "Udemy", level: "Beginner", url: "https://www.udemy.com/course/full-stack-ai-with-python/" },
      { title: "The AI Engineer Course: Complete AI Engineer Bootcamp", provider: "Udemy", level: "Beginner", url: "https://www.udemy.com/course/the-ai-engineer-course-complete-ai-engineer-bootcamp/" },
      { title: "Gen AI - LLM RAG Two in One: LangChain + LlamaIndex", provider: "Udemy", level: "Intermediate", url: "https://www.udemy.com/course/llm-rag-langchain-llamaindex/" },
      { title: "Full Stack AI Mastery: Python + React + FastAPI + LangChain", provider: "Udemy", level: "Intermediate", url: "https://www.udemy.com/course/full-stack-ai-mastery/" },
      { title: "LangChain & LangGraph AI Engineer: Agents, Agentic RAG & MCP", provider: "Udemy", level: "Intermediate", url: "https://www.udemy.com/course/langchain/" },
      { title: "LangGraph - Develop LLM powered AI agents with LangGraph", provider: "Udemy", level: "Advanced", url: "https://www.udemy.com/course/langgraph/" },
      { title: "AI Engineer Core Track: LLM Engineering, RAG, QLoRA, Agents", provider: "Udemy", level: "Advanced", url: "https://www.udemy.com/course/llm-engineering-master-ai-and-large-language-models/" },
      { title: "Complete Agentic AI Bootcamp with LangGraph and LangChain", provider: "Udemy", level: "Advanced", url: "https://www.udemy.com/course/complete-agentic-ai-bootcamp-with-langgraph-and-langchain/" },
    ],
    "LinkedIn Learning": [
      { title: "Python Essential Training", provider: "LinkedIn Learning", level: "Beginner", url: "https://www.linkedin.com/learning/python-essential-training-18764650" },
      { title: "React Essential Training", provider: "LinkedIn Learning", level: "Intermediate", url: "https://www.linkedin.com/learning/react-essential-training" },
      { title: "Generative AI: Working with Large Language Models", provider: "LinkedIn Learning", level: "Advanced", url: "https://www.linkedin.com/learning/generative-ai-working-with-large-language-models" },
    ],
  },
  "ai-qa": {
    Udemy: [
      { title: "Selenium WebDriver with Java - Basics to Advanced + Frameworks", provider: "Udemy", level: "Beginner", url: "https://www.udemy.com/course/selenium-real-time-examplesinterview-questions/" },
      { title: "Rest API Testing (Automation) from Scratch - Rest Assured Java", provider: "Udemy", level: "Intermediate", url: "https://www.udemy.com/course/rest-api-automation-testing-rest-assured/" },
      { title: "Playwright JS/TS Automation Testing from Scratch & Framework", provider: "Udemy", level: "Advanced", url: "https://www.udemy.com/course/playwright-tutorials-automation-testing/" },
    ],
    "LinkedIn Learning": [
      { title: "Test Automation Foundations", provider: "LinkedIn Learning", level: "Beginner", url: "https://www.linkedin.com/learning/test-automation-foundations" },
      { title: "Selenium Essential Training", provider: "LinkedIn Learning", level: "Intermediate", url: "https://www.linkedin.com/learning/selenium-essential-training" },
      { title: "Software Testing Foundations: Test Management", provider: "LinkedIn Learning", level: "Advanced", url: "https://www.linkedin.com/learning/software-testing-foundations-test-management" },
    ],
  },
  "ai-devops": {
    Udemy: [
      { title: "Full Stack Generative and Agentic AI with Python", provider: "Udemy", level: "Beginner", url: "https://www.udemy.com/course/full-stack-ai-with-python/" },
      { title: "The AI Engineer Course: Complete AI Engineer Bootcamp", provider: "Udemy", level: "Beginner", url: "https://www.udemy.com/course/the-ai-engineer-course-complete-ai-engineer-bootcamp/" },
      { title: "Gen AI - LLM RAG Two in One: LangChain + LlamaIndex", provider: "Udemy", level: "Intermediate", url: "https://www.udemy.com/course/llm-rag-langchain-llamaindex/" },
      { title: "LangChain & LangGraph AI Engineer: Agents, Agentic RAG & MCP", provider: "Udemy", level: "Intermediate", url: "https://www.udemy.com/course/langchain/" },
      { title: "Complete Agentic AI Bootcamp with LangGraph and LangChain", provider: "Udemy", level: "Advanced", url: "https://www.udemy.com/course/complete-agentic-ai-bootcamp-with-langgraph-and-langchain/" },
      { title: "Full Stack AI Mastery: Python + React + FastAPI + LangChain", provider: "Udemy", level: "Advanced", url: "https://www.udemy.com/course/full-stack-ai-mastery/" },
    ],
    "LinkedIn Learning": [
      { title: "DevOps Foundations", provider: "LinkedIn Learning", level: "Beginner", url: "https://www.linkedin.com/learning/devops-foundations" },
      { title: "Learning Docker", provider: "LinkedIn Learning", level: "Intermediate", url: "https://www.linkedin.com/learning/learning-docker-2" },
      { title: "Learning Kubernetes", provider: "LinkedIn Learning", level: "Advanced", url: "https://www.linkedin.com/learning/learning-kubernetes" },
    ],
  },
  "ai-architect": {
    Udemy: [
      { title: "Software Architecture & Design of Modern Large Scale Systems", provider: "Udemy", level: "Beginner", url: "https://www.udemy.com/course/software-architecture-design-of-modern-large-scale-systems/" },
      { title: "Microservices Architecture - The Complete Guide", provider: "Udemy", level: "Intermediate", url: "https://www.udemy.com/course/microservices-architecture-the-complete-guide/" },
      { title: "AI for Presales and Solutions Architects", provider: "Udemy", level: "Intermediate", url: "https://www.udemy.com/course/ai-for-presales-and-solutions-architects/" },
      { title: "The AI Engineer Course: Complete AI Engineer Bootcamp", provider: "Udemy", level: "Intermediate", url: "https://www.udemy.com/course/the-ai-engineer-course-complete-ai-engineer-bootcamp/" },
      { title: "Gen AI - LLM RAG Two in One: LangChain + LlamaIndex", provider: "Udemy", level: "Advanced", url: "https://www.udemy.com/course/llm-rag-langchain-llamaindex/" },
      { title: "Complete Agentic AI Bootcamp with LangGraph and LangChain", provider: "Udemy", level: "Advanced", url: "https://www.udemy.com/course/complete-agentic-ai-bootcamp-with-langgraph-and-langchain/" },
    ],
    "LinkedIn Learning": [
      { title: "Software Architecture Foundations", provider: "LinkedIn Learning", level: "Beginner", url: "https://www.linkedin.com/learning/software-architecture-foundations" },
      { title: "Microservices Foundations", provider: "LinkedIn Learning", level: "Intermediate", url: "https://www.linkedin.com/learning/microservices-foundations" },
      { title: "Cloud Architecture: Core Concepts", provider: "LinkedIn Learning", level: "Advanced", url: "https://www.linkedin.com/learning/cloud-architecture-core-concepts" },
    ],
  },
  "ai-pm": {
    Udemy: [
      { title: "Artificial Intelligence for Project Managers", provider: "Udemy", level: "Beginner", url: "https://www.udemy.com/course/artificial-intelligence-for-project-managers/" },
      { title: "Project Management with Gen AI: A Guide for Project Managers", provider: "Udemy", level: "Intermediate", url: "https://www.udemy.com/course/project-management-with-gen-ai-a-guide-for-project-managers/" },
      { title: "The Complete Prompt Engineering for AI Bootcamp", provider: "Udemy", level: "Intermediate", url: "https://www.udemy.com/course/the-complete-prompt-engineering-for-ai-bootcamp/" },
      { title: "Complete Project Manager's Practical Guide to Using AI", provider: "Udemy", level: "Advanced", url: "https://www.udemy.com/course/project-management-ai/" },
    ],
    "LinkedIn Learning": [
      { title: "Project Management Foundations", provider: "LinkedIn Learning", level: "Beginner", url: "https://www.linkedin.com/learning/project-management-foundations-4" },
      { title: "Agile Foundations", provider: "LinkedIn Learning", level: "Intermediate", url: "https://www.linkedin.com/learning/agile-foundations" },
      { title: "Learning Jira: Leveraging Sprints, Releasing Features, Fixing Bugs, and Tracking Development", provider: "LinkedIn Learning", level: "Advanced", url: "https://www.linkedin.com/learning/learning-jira-leveraging-sprints-releasing-features-fixing-bugs-and-tracking-development" },
    ],
  },
  "ai-ba": {
    Udemy: [
      { title: "The AI Engineer Course: Complete AI Engineer Bootcamp", provider: "Udemy", level: "Beginner", url: "https://www.udemy.com/course/the-ai-engineer-course-complete-ai-engineer-bootcamp/" },
      { title: "AI & ChatGPT for QA Engineers", provider: "Udemy", level: "Beginner", url: "https://www.udemy.com/course/ai-chatgpt-for-qa-engineers/" },
      { title: "GenAI & Prompt Engineering for QA, Automation & Performance Testing", provider: "Udemy", level: "Intermediate", url: "https://www.udemy.com/course/next-gen-qa-integrating-generative-ai-in-software-testing/" },
      { title: "Gen AI - LLM RAG Two in One: LangChain + LlamaIndex", provider: "Udemy", level: "Intermediate", url: "https://www.udemy.com/course/llm-rag-langchain-llamaindex/" },
      { title: "LangChain & LangGraph AI Engineer: Agents, Agentic RAG & MCP", provider: "Udemy", level: "Advanced", url: "https://www.udemy.com/course/langchain/" },
      { title: "Full Stack AI Mastery: Python + React + FastAPI + LangChain", provider: "Udemy", level: "Advanced", url: "https://www.udemy.com/course/full-stack-ai-mastery/" },
    ],
    "LinkedIn Learning": [
      { title: "Business Analysis Foundations: Competencies", provider: "LinkedIn Learning", level: "Beginner", url: "https://www.linkedin.com/learning/business-analysis-foundations-competencies" },
      { title: "Learning SQL Programming", provider: "LinkedIn Learning", level: "Intermediate", url: "https://www.linkedin.com/learning/learning-sql-programming" },
      { title: "Requirements Elicitation for Business Analysis: Stakeholder Conversations", provider: "LinkedIn Learning", level: "Advanced", url: "https://www.linkedin.com/learning/requirements-elicitation-for-business-analysis-stakeholder-conversations" },
    ],
  },
  "ai-scrum-master": {
    Udemy: [
      { title: "The AI Engineer Course: Complete AI Engineer Bootcamp", provider: "Udemy", level: "Beginner", url: "https://www.udemy.com/course/the-ai-engineer-course-complete-ai-engineer-bootcamp/" },
      { title: "AI & ChatGPT for QA Engineers", provider: "Udemy", level: "Beginner", url: "https://www.udemy.com/course/ai-chatgpt-for-qa-engineers/" },
      { title: "GenAI & Prompt Engineering for QA, Automation & Performance Testing", provider: "Udemy", level: "Intermediate", url: "https://www.udemy.com/course/next-gen-qa-integrating-generative-ai-in-software-testing/" },
      { title: "LangChain & LangGraph AI Engineer: Agents, Agentic RAG & MCP", provider: "Udemy", level: "Intermediate", url: "https://www.udemy.com/course/langchain/" },
      { title: "Complete Agentic AI Bootcamp with LangGraph and LangChain", provider: "Udemy", level: "Advanced", url: "https://www.udemy.com/course/complete-agentic-ai-bootcamp-with-langgraph-and-langchain/" },
      { title: "Full Stack AI Mastery: Python + React + FastAPI + LangChain", provider: "Udemy", level: "Advanced", url: "https://www.udemy.com/course/full-stack-ai-mastery/" },
    ],
    "LinkedIn Learning": [
      { title: "Scrum: The Basics", provider: "LinkedIn Learning", level: "Beginner", url: "https://www.linkedin.com/learning/scrum-the-basics" },
      { title: "Agile Foundations", provider: "LinkedIn Learning", level: "Intermediate", url: "https://www.linkedin.com/learning/agile-foundations" },
      { title: "Agile at Work: Building Your Agile Team", provider: "LinkedIn Learning", level: "Advanced", url: "https://www.linkedin.com/learning/agile-at-work-building-your-agile-team-2015" },
    ],
  },
  "ai-delivery-manager": {
    Udemy: [
      { title: "Program Management Course - Program Manager Essentials", provider: "Udemy", level: "Beginner", url: "https://www.udemy.com/course/program-management-course/" },
      { title: "Project Portfolio Management Foundations", provider: "LinkedIn Learning", level: "Intermediate", url: "https://www.linkedin.com/learning/project-portfolio-management-foundations" },
      { title: "Microsoft Power BI Desktop for Business Intelligence", provider: "Udemy", level: "Advanced", url: "https://www.udemy.com/course/microsoft-power-bi-up-running-with-power-bi-desktop/" },
    ],
    "LinkedIn Learning": [
      { title: "Learning Program Management", provider: "LinkedIn Learning", level: "Beginner", url: "https://www.linkedin.com/learning/learning-program-management" },
      { title: "Project Management Simplified", provider: "LinkedIn Learning", level: "Intermediate", url: "https://www.linkedin.com/learning/project-management-simplified-2019" },
      { title: "Power BI Essential Training", provider: "LinkedIn Learning", level: "Advanced", url: "https://www.linkedin.com/learning/power-bi-essential-training-25882735" },
    ],
  },
  "ai-tpm": {
    Udemy: [
      { title: "Artificial Intelligence for Project Managers", provider: "Udemy", level: "Beginner", url: "https://www.udemy.com/course/artificial-intelligence-for-project-managers/" },
      { title: "Project Management with Gen AI: A Guide for Project Managers", provider: "Udemy", level: "Intermediate", url: "https://www.udemy.com/course/project-management-with-gen-ai-a-guide-for-project-managers/" },
      { title: "The Complete Prompt Engineering for AI Bootcamp", provider: "Udemy", level: "Intermediate", url: "https://www.udemy.com/course/the-complete-prompt-engineering-for-ai-bootcamp/" },
      { title: "2 Week AI for Project Management Certification", provider: "Udemy", level: "Advanced", url: "https://www.udemy.com/course/2-week-ai-for-project-management-certification/" },
      { title: "Full Stack AI Mastery: Python + React + FastAPI + LangChain", provider: "Udemy", level: "Advanced", url: "https://www.udemy.com/course/full-stack-ai-mastery/" },
    ],
    "LinkedIn Learning": [
      { title: "Project Management: Technical Projects", provider: "LinkedIn Learning", level: "Beginner", url: "https://www.linkedin.com/learning/project-management-technical-projects-25812030" },
      { title: "Software Architecture Foundations", provider: "LinkedIn Learning", level: "Intermediate", url: "https://www.linkedin.com/learning/software-architecture-foundations" },
      { title: "Cloud Architecture: Core Concepts", provider: "LinkedIn Learning", level: "Advanced", url: "https://www.linkedin.com/learning/cloud-architecture-core-concepts" },
    ],
  },
  "ai-product-manager": {
    Udemy: [
      { title: "Become a Product Manager", provider: "Udemy", level: "Beginner", url: "https://www.udemy.com/course/become-a-product-manager-learn-the-skills-get-a-job/" },
      { title: "Product Management 101", provider: "Udemy", level: "Intermediate", url: "https://www.udemy.com/course/productmanagement101/" },
      { title: "Advanced Product Management: Vision, Strategy & Metrics", provider: "Udemy", level: "Advanced", url: "https://www.udemy.com/course/advanced-product-management-vision-strategy-metrics/" },
    ],
    "LinkedIn Learning": [
      { title: "Product Management First Steps", provider: "LinkedIn Learning", level: "Beginner", url: "https://www.linkedin.com/learning/product-management-first-steps" },
      { title: "Building a Product Roadmap", provider: "LinkedIn Learning", level: "Intermediate", url: "https://www.linkedin.com/learning/product-management-building-a-product-roadmap" },
      { title: "Product Management: Building a Product Strategy", provider: "LinkedIn Learning", level: "Advanced", url: "https://www.linkedin.com/learning/product-management-building-a-product-strategy" },
    ],
  },
};

export const aiCareerRoadmaps: CareerRoadmap[] = [
  {
    id: "ai-engineer",
    category: "Engineering",
    currentRole: "Traditional Developer",
    futureRole: "AI Engineer",
    careerOverview:
      "Career Path: Developer -> Senior Developer -> AI Engineer -> GenAI Engineer -> Agentic AI Engineer. This pathway blends software engineering fundamentals with applied AI implementation, from APIs and RAG to agentic orchestration.",
    skillsNeeded: [
      "Python",
      "FastAPI",
      "React",
      "Prompt Engineering",
      "RAG",
      "LangChain",
      "LangGraph",
      "Vector DB",
      "MCP",
      "Agents",
      "AI Deployment",
    ],
    learningTimeline: "Estimated completion: 8-14 Weeks per role",
    toolsUsed: ["Python", "Node.js", "React", "FastAPI", "PostgreSQL", "LangChain", "LangGraph", "Docker"],
    recommendedCertifications: [
      { name: "Microsoft AI Fundamentals", description: "Builds core AI vocabulary and practical understanding for early-stage learners." },
      { name: "Azure AI Engineer Associate", description: "Useful for professionals implementing cloud-first AI services." },
      { name: "AWS AI Practitioner", description: "Introduces cloud AI capabilities and responsible implementation basics." },
    ],
    skillLevels: [
      { label: "Beginner", percentage: 33, estimatedDuration: "2 Weeks" },
      { label: "Intermediate", percentage: 66, estimatedDuration: "4 Weeks" },
      { label: "Advanced", percentage: 100, estimatedDuration: "3 Months" },
    ],
    practiceProjects: [
      "RAG-enabled enterprise knowledge assistant",
      "Agentic workflow automation with LangGraph",
      "React + FastAPI production AI app",
      "Final portfolio: Enterprise AI Assistant with document upload and chat interface",
    ],
    roadmapSteps: [
      { step: 1, phase: "Week 1-2 (Phase 1)", skillArea: "Programming and AI Foundations", whatYouLearn: "Python, APIs, Git and GitHub, OpenAI APIs, AI fundamentals", whyItMatters: "Builds the practical coding base for all AI engineering workflows.", recommendedResource: "Full Stack Generative and Agentic AI with Python" },
      { step: 2, phase: "Week 3-4 (Phase 1)", skillArea: "LLM Fundamentals", whatYouLearn: "Prompt engineering, embeddings, vector databases, AI app development", whyItMatters: "Introduces core LLM patterns used in real-world AI products.", recommendedResource: "The AI Engineer Course: Complete AI Engineer Bootcamp" },
      { step: 3, phase: "Week 5 (Phase 2)", skillArea: "RAG Engineering", whatYouLearn: "RAG architecture, semantic search, embeddings, ChromaDB, Pinecone", whyItMatters: "RAG improves accuracy and grounding with external knowledge.", recommendedResource: "Gen AI - LLM RAG Two in One: LangChain + LlamaIndex" },
      { step: 4, phase: "Week 6 (Phase 2)", skillArea: "Full Stack AI Applications", whatYouLearn: "React, FastAPI, LangChain, AI app deployment", whyItMatters: "Connects backend AI logic with user-facing interfaces and deployment.", recommendedResource: "Full Stack AI Mastery: Python + React + FastAPI + LangChain" },
      { step: 5, phase: "Week 7-8 (Phase 3)", skillArea: "LangChain and Retrieval", whatYouLearn: "Chains, memory, tools, agents, retrieval systems", whyItMatters: "Enables modular orchestration for complex LLM applications.", recommendedResource: "LangChain & LangGraph AI Engineer: Agents, Agentic RAG & MCP" },
      { step: 6, phase: "Week 9 (Phase 3)", skillArea: "Agentic AI Engineering", whatYouLearn: "Agentic AI, multi-agent systems, tool calling, structured outputs", whyItMatters: "Creates autonomous and tool-augmented workflows for advanced use cases.", recommendedResource: "LangGraph - Develop LLM powered AI agents with LangGraph" },
      { step: 7, phase: "Week 10 (Phase 4)", skillArea: "Advanced LLM Engineering", whatYouLearn: "Production systems, evaluation, monitoring, optimization, enterprise AI", whyItMatters: "Prepares you to run reliable and measurable LLM systems in production.", recommendedResource: "AI Engineer Core Track: LLM Engineering, RAG, QLoRA, Agents" },
      { step: 8, phase: "Week 11-12 (Phase 4)", skillArea: "LangGraph Workflows", whatYouLearn: "Agent workflows, human-in-the-loop patterns, state management, orchestration", whyItMatters: "Supports robust multi-agent control flow for enterprise-grade AI products.", recommendedResource: "Complete Agentic AI Bootcamp with LangGraph and LangChain" },
      { step: 9, phase: "Week 13-14 (Phase 5)", skillArea: "Final Portfolio Project", whatYouLearn: "React frontend, FastAPI backend, LangChain, LangGraph, RAG, vector database, authentication, deployment", whyItMatters: "Demonstrates full-stack AI engineering capability with a deployable project.", recommendedResource: "Build Enterprise AI Assistant with RAG, agentic AI, and document-aware chat" },
    ],
    resources: roleResources["ai-engineer"],
  },
  {
    id: "ai-qa",
    category: "Quality",
    currentRole: "QA Engineer",
    futureRole: "AI-Driven QA Engineer",
    careerOverview:
      "This track helps QA professionals evolve from manual execution to intelligent quality engineering by combining automation, AI-assisted test design, risk prioritization, and release confidence reporting.",
    skillsNeeded: [
      "Manual and automation testing foundations",
      "Playwright or Selenium implementation",
      "API testing and SQL validation",
      "AI-assisted test case generation",
      "AI-powered bug summarization and triage",
      "CI/CD quality gates and reporting",
    ],
    learningTimeline: "14-week quality transformation roadmap",
    toolsUsed: ["Playwright", "Selenium", "Postman", "SQL", "GitHub Actions", "AI QA assistants"],
    recommendedCertifications: [
      { name: "ISTQB Foundation", description: "Provides testing structure and terminology for quality workflows." },
      { name: "Microsoft AI Fundamentals", description: "Builds understanding of practical AI capabilities for QA automation." },
      { name: "Certified Agile Tester", description: "Helps QA align test practices with fast delivery cycles." },
    ],
    skillLevels: [
      { label: "Beginner", percentage: 30, estimatedDuration: "2 Weeks" },
      { label: "Intermediate", percentage: 65, estimatedDuration: "4 Weeks" },
      { label: "Advanced", percentage: 100, estimatedDuration: "3 Months" },
    ],
    practiceProjects: ["AI test case generator", "Playwright regression suite", "Bug triage assistant", "Quality dashboard"],
    roadmapSteps: [
      { step: 1, phase: "Week 1-2", skillArea: "Testing Fundamentals", whatYouLearn: "Test plans, test cases, defect lifecycle", whyItMatters: "Core quality principles remain essential in AI-supported testing.", recommendedResource: "Software testing fundamentals" },
      { step: 2, phase: "Week 3", skillArea: "Risk-based Testing", whatYouLearn: "Critical path and risk prioritization", whyItMatters: "AI tools are most useful when aligned to risk impact.", recommendedResource: "Risk testing handbook" },
      { step: 3, phase: "Week 4", skillArea: "API Testing", whatYouLearn: "Request validation and payload checks", whyItMatters: "Modern products rely on API reliability across services.", recommendedResource: "API testing starter" },
      { step: 4, phase: "Week 5", skillArea: "SQL Validation", whatYouLearn: "Data verification queries and integrity checks", whyItMatters: "Data quality affects functional and AI behavior.", recommendedResource: "SQL for QA" },
      { step: 5, phase: "Week 6", skillArea: "Playwright Basics", whatYouLearn: "UI automation and assertions", whyItMatters: "Automation reduces repetitive execution overhead.", recommendedResource: "Playwright quickstart" },
      { step: 6, phase: "Week 7", skillArea: "Selenium Patterns", whatYouLearn: "Cross-browser automation structure", whyItMatters: "Legacy and enterprise suites still use Selenium patterns.", recommendedResource: "Selenium applied path" },
      { step: 7, phase: "Week 8", skillArea: "AI Test Design", whatYouLearn: "Prompt-driven test idea generation", whyItMatters: "AI expands coverage ideas faster than manual brainstorming.", recommendedResource: "AI in QA workshop" },
      { step: 8, phase: "Week 9", skillArea: "Bug Summaries", whatYouLearn: "AI-assisted bug rewriting and impact description", whyItMatters: "Clear defects accelerate developer resolution.", recommendedResource: "Bug reporting excellence" },
      { step: 9, phase: "Week 10", skillArea: "Test Data with AI", whatYouLearn: "Synthetic data scenarios and edge cases", whyItMatters: "Good test data improves confidence and reduces blind spots.", recommendedResource: "Test data strategy" },
      { step: 10, phase: "Week 11", skillArea: "CI/CD Integration", whatYouLearn: "Automated checks in pipelines", whyItMatters: "Frequent releases require automated quality gates.", recommendedResource: "CI testing basics" },
      { step: 11, phase: "Week 12", skillArea: "Flaky Test Control", whatYouLearn: "Stabilization and retry strategy", whyItMatters: "Reliable automation quality is more important than raw test volume.", recommendedResource: "Automation stability guide" },
      { step: 12, phase: "Week 13", skillArea: "Quality Metrics", whatYouLearn: "Coverage trends and defect leakage analysis", whyItMatters: "Measurement supports better release decisions.", recommendedResource: "QA metrics dashboard" },
      { step: 13, phase: "Week 14", skillArea: "Portfolio QA Project", whatYouLearn: "AI-assisted test automation project", whyItMatters: "Practical artifacts demonstrate applied capability.", recommendedResource: "QA portfolio template" },
    ],
    resources: roleResources["ai-qa"],
  },
  {
    id: "ai-devops",
    category: "Operations",
    currentRole: "DevOps Engineer",
    futureRole: "AI DevOps Engineer",
    careerOverview:
      "Career Path: DevOps Engineer -> Senior DevOps -> AI DevOps Engineer -> AIOps Engineer -> AI Platform Engineer. This pathway brings AI support into CI/CD, observability, and platform reliability.",
    skillsNeeded: [
      "Docker",
      "Kubernetes",
      "GitHub Actions",
      "CI/CD",
      "AIOps",
      "Monitoring",
      "Grafana",
      "Prometheus",
      "AI Agents",
      "LangGraph",
    ],
    learningTimeline: "Estimated completion: 8-14 Weeks per role",
    toolsUsed: ["Linux", "Docker", "Kubernetes", "GitHub Actions", "Terraform", "Prometheus", "Grafana"],
    recommendedCertifications: [
      { name: "AWS AI Practitioner", description: "Introduces AI service capabilities in cloud-native environments." },
      { name: "Azure AI Fundamentals", description: "Builds AI concepts that can be integrated with DevOps workflows." },
      { name: "Certified Kubernetes Application Developer", description: "Strengthens container orchestration and deployment confidence." },
    ],
    skillLevels: [
      { label: "Beginner", percentage: 35, estimatedDuration: "2 Weeks" },
      { label: "Intermediate", percentage: 70, estimatedDuration: "6 Weeks" },
      { label: "Advanced", percentage: 100, estimatedDuration: "3 Months" },
    ],
    practiceProjects: ["Kubernetes deployment", "AIOps monitoring dashboard", "AI incident triage bot", "Infrastructure drift checker"],
    roadmapSteps: [
      { step: 1, phase: "Week 1-2", skillArea: "Linux Core", whatYouLearn: "Shell scripting, permissions, process control", whyItMatters: "Linux fluency is foundational for DevOps reliability.", recommendedResource: "Linux admin fundamentals" },
      { step: 2, phase: "Week 3", skillArea: "Git Workflows", whatYouLearn: "Branch strategy and release tagging", whyItMatters: "Version hygiene improves repeatable deployment.", recommendedResource: "GitOps starter" },
      { step: 3, phase: "Week 4", skillArea: "Cloud Basics", whatYouLearn: "Core services and architecture choices", whyItMatters: "Cloud context is needed for scalable AI operations.", recommendedResource: "Cloud essentials" },
      { step: 4, phase: "Week 5", skillArea: "Docker", whatYouLearn: "Image creation and container runtime", whyItMatters: "Container consistency improves deployment reliability.", recommendedResource: "Docker practical path" },
      { step: 5, phase: "Week 6", skillArea: "CI/CD", whatYouLearn: "Pipeline stages and quality gates", whyItMatters: "Automation reduces manual release risk.", recommendedResource: "GitHub Actions guide" },
      { step: 6, phase: "Week 7", skillArea: "Kubernetes", whatYouLearn: "Pods, services, scaling, config", whyItMatters: "Orchestration is key for modern workloads.", recommendedResource: "K8s essentials" },
      { step: 7, phase: "Week 8", skillArea: "Infrastructure as Code", whatYouLearn: "Declarative provisioning patterns", whyItMatters: "IaC improves repeatability and governance.", recommendedResource: "Terraform basics" },
      { step: 8, phase: "Week 9", skillArea: "Monitoring", whatYouLearn: "Metrics, alerts, SLO concepts", whyItMatters: "Observability enables proactive operations.", recommendedResource: "Prometheus and Grafana" },
      { step: 9, phase: "Week 10", skillArea: "Log Intelligence", whatYouLearn: "Log parsing and anomaly checks", whyItMatters: "Log quality improves incident diagnostics.", recommendedResource: "Log analysis toolkit" },
      { step: 10, phase: "Week 11", skillArea: "AI-assisted Deployment", whatYouLearn: "Release notes, risk prediction prompts", whyItMatters: "AI can support safer release planning.", recommendedResource: "AI DevOps playbook" },
      { step: 11, phase: "Week 12", skillArea: "AIOps Basics", whatYouLearn: "Event correlation and incident suggestions", whyItMatters: "AIOps supports faster root-cause exploration.", recommendedResource: "AIOps intro" },
      { step: 12, phase: "Week 13", skillArea: "Incident Response", whatYouLearn: "Runbooks and postmortem structure", whyItMatters: "Operational maturity requires repeatable response patterns.", recommendedResource: "SRE incident guide" },
      { step: 13, phase: "Week 14", skillArea: "Portfolio Project", whatYouLearn: "AI-supported DevOps dashboard", whyItMatters: "Portfolio projects demonstrate practical transition readiness.", recommendedResource: "Ops project checklist" },
    ],
    resources: roleResources["ai-devops"],
  },
  {
    id: "ai-architect",
    category: "Engineering",
    currentRole: "Solution Architect",
    futureRole: "AI Architect",
    careerOverview:
      "Career Path: Solution Architect -> Enterprise Architect -> AI Architect -> Enterprise AI Architect. This roadmap focuses on system design, cloud AI choices, RAG architecture, and enterprise-grade agent workflows.",
    skillsNeeded: [
      "Enterprise Architecture",
      "RAG",
      "MCP",
      "Agents",
      "Microservices",
      "Cloud AI",
      "Azure AI",
      "AWS Bedrock",
      "System Design",
    ],
    learningTimeline: "Estimated completion: 8-14 Weeks per role",
    toolsUsed: ["Azure AI", "AWS Bedrock", "LangGraph", "LangChain", "FastAPI", "Kubernetes", "Architecture diagrams"],
    recommendedCertifications: [
      { name: "Azure AI Engineer Associate", description: "Validates practical cloud AI architecture and implementation skills." },
      { name: "AWS AI Practitioner", description: "Builds cloud AI service understanding for enterprise architecture decisions." },
      { name: "TOGAF Foundation", description: "Improves structured enterprise architecture decision-making." },
    ],
    skillLevels: [
      { label: "Beginner", percentage: 34, estimatedDuration: "2-3 Weeks" },
      { label: "Intermediate", percentage: 68, estimatedDuration: "3-4 Weeks" },
      { label: "Advanced", percentage: 100, estimatedDuration: "3-5 Weeks" },
    ],
    practiceProjects: [
      "Enterprise AI reference architecture",
      "RAG and agent workflow blueprint",
      "Cloud AI deployment topology",
      "Capstone: enterprise AI platform architecture case study",
    ],
    roadmapSteps: [
      { step: 1, phase: "Week 1-2", skillArea: "Architecture Foundations", whatYouLearn: "Large-scale system design and architectural trade-offs", whyItMatters: "Strong architecture fundamentals support scalable AI decisions.", recommendedResource: "Software Architecture & Design of Modern Large Scale Systems" },
      { step: 2, phase: "Week 3", skillArea: "Microservices Architecture", whatYouLearn: "Service decomposition and distributed system design", whyItMatters: "AI platforms often rely on decoupled microservice architecture.", recommendedResource: "Microservices Architecture - The Complete Guide" },
      { step: 3, phase: "Week 4", skillArea: "Solutioning with AI", whatYouLearn: "AI presales and architecture communication", whyItMatters: "Architects must align technical design with business value.", recommendedResource: "AI for Presales and Solutions Architects" },
      { step: 4, phase: "Week 5-6", skillArea: "AI Engineering Core", whatYouLearn: "Prompting, embeddings, and production AI workflows", whyItMatters: "Architecture decisions need hands-on understanding of AI implementation patterns.", recommendedResource: "The AI Engineer Course: Complete AI Engineer Bootcamp" },
      { step: 5, phase: "Week 7-8", skillArea: "RAG Systems", whatYouLearn: "Retrieval, indexing, and context-grounded generation", whyItMatters: "RAG design improves enterprise answer quality and traceability.", recommendedResource: "Gen AI - LLM RAG Two in One: LangChain + LlamaIndex" },
      { step: 6, phase: "Week 9-12", skillArea: "Agentic Orchestration", whatYouLearn: "Stateful graph workflows and multi-agent orchestration", whyItMatters: "Enterprise AI architecture increasingly requires robust agent control flow.", recommendedResource: "Complete Agentic AI Bootcamp with LangGraph and LangChain" },
      { step: 7, phase: "Week 13-14", skillArea: "Final Capstone Project", whatYouLearn: "Design an enterprise AI architecture roadmap with governance and deployment", whyItMatters: "Capstones demonstrate end-to-end architecture capability for AI leadership roles.", recommendedResource: "Enterprise AI architecture capstone implementation" },
    ],
    resources: roleResources["ai-architect"],
  },
  {
    id: "ai-pm",
    category: "Management",
    currentRole: "Project Manager",
    futureRole: "AI Project Manager",
    careerOverview:
      "Career Path: Project Manager -> Senior PM -> AI PM -> AI Program Manager. This roadmap focuses on AI-assisted planning, reporting, governance, and delivery visibility.",
    skillsNeeded: [
      "AI Planning",
      "AI Reporting",
      "Risk Management",
      "Roadmaps",
      "Portfolio Management",
      "AI Governance",
    ],
    learningTimeline: "Estimated completion: 8-14 Weeks per role",
    toolsUsed: ["Jira", "Confluence", "Notion", "Sheets", "Meeting transcription tools", "AI copilots"],
    recommendedCertifications: [
      { name: "PMI CAPM", description: "Supports foundational project management discipline." },
      { name: "PMI PMP", description: "Strengthens enterprise project leadership capabilities." },
      { name: "Microsoft AI Fundamentals", description: "Provides practical AI literacy for project decision-making." },
    ],
    skillLevels: [
      { label: "Beginner", percentage: 30, estimatedDuration: "2 Weeks" },
      { label: "Intermediate", percentage: 65, estimatedDuration: "4 Weeks" },
      { label: "Advanced", percentage: 100, estimatedDuration: "6 Months" },
    ],
    practiceProjects: ["AI meeting summary workflow", "Risk tracker assistant", "Weekly PM dashboard", "Prioritization co-pilot"],
    roadmapSteps: [
      { step: 1, phase: "Week 1-2", skillArea: "Agile Foundations", whatYouLearn: "Sprint cycles and backlog basics", whyItMatters: "AI use must align with delivery frameworks.", recommendedResource: "Agile PM fundamentals" },
      { step: 2, phase: "Week 3", skillArea: "Project Planning", whatYouLearn: "Scope, timeline, milestone mapping", whyItMatters: "Solid planning supports meaningful AI augmentation.", recommendedResource: "Planning workshop" },
      { step: 3, phase: "Week 4", skillArea: "Risk Management", whatYouLearn: "Risk registers and mitigation planning", whyItMatters: "Risk visibility improves delivery predictability.", recommendedResource: "Risk management guide" },
      { step: 4, phase: "Week 5", skillArea: "Stakeholder Communication", whatYouLearn: "Status communication structures", whyItMatters: "Clear communication builds stakeholder trust.", recommendedResource: "Executive communication path" },
      { step: 5, phase: "Week 6", skillArea: "AI Meeting Notes", whatYouLearn: "Summaries, action extraction, follow-ups", whyItMatters: "Meeting efficiency improves team focus.", recommendedResource: "AI productivity templates" },
      { step: 6, phase: "Week 7", skillArea: "AI Reporting", whatYouLearn: "Progress narrative and trend analysis", whyItMatters: "Reporting quality supports better decisions.", recommendedResource: "Project reporting with AI" },
      { step: 7, phase: "Week 8", skillArea: "Task Prioritization", whatYouLearn: "Scoring tasks with constraints", whyItMatters: "Prioritization prevents delivery drift.", recommendedResource: "Prioritization frameworks" },
      { step: 8, phase: "Week 9", skillArea: "Prompt Design for PM", whatYouLearn: "Role-specific prompt patterns", whyItMatters: "Prompt clarity improves AI output relevance.", recommendedResource: "PM prompt handbook" },
      { step: 9, phase: "Week 10", skillArea: "Delivery Metrics", whatYouLearn: "Velocity, cycle time, blockers", whyItMatters: "Metric interpretation guides realistic decisions.", recommendedResource: "Agile metrics guide" },
      { step: 10, phase: "Week 11", skillArea: "AI Dashboarding", whatYouLearn: "Auto summaries and trend visuals", whyItMatters: "Dashboards help identify priorities quickly.", recommendedResource: "Dashboard design basics" },
      { step: 11, phase: "Week 12", skillArea: "Cross-team Coordination", whatYouLearn: "Dependencies and communication rhythms", whyItMatters: "AI tools support but do not replace team alignment.", recommendedResource: "Cross-functional PM playbook" },
      { step: 12, phase: "Week 13", skillArea: "Governance and Ethics", whatYouLearn: "Data privacy and quality checks", whyItMatters: "Responsible AI use protects teams and customers.", recommendedResource: "Responsible AI primer" },
      { step: 13, phase: "Week 14", skillArea: "Portfolio Project", whatYouLearn: "AI-assisted PM operations setup", whyItMatters: "Portfolio artifacts show practical execution maturity.", recommendedResource: "PM portfolio template" },
    ],
    resources: roleResources["ai-pm"],
  },
  {
    id: "ai-ba",
    category: "Analysis",
    currentRole: "Business Analyst",
    futureRole: "AI Business Analyst",
    careerOverview:
      "Career Path: Business Analyst -> Senior BA -> AI Business Analyst -> AI Product Analyst. This roadmap helps analysts deliver stronger requirement and documentation workflows with AI.",
    skillsNeeded: [
      "Requirements",
      "User Stories",
      "BRD",
      "FRD",
      "Prompt Engineering",
      "AI Documentation",
      "Workflow Mapping",
      "RAG",
    ],
    learningTimeline: "Estimated completion: 8-14 Weeks per role",
    toolsUsed: ["Excel", "SQL", "Miro", "Jira", "Confluence", "AI documentation tools"],
    recommendedCertifications: [
      { name: "ECBA", description: "Introduces BA frameworks and stakeholder-oriented analysis." },
      { name: "Google Data Analytics", description: "Builds data interpretation capabilities for informed recommendations." },
      { name: "Microsoft AI Fundamentals", description: "Strengthens understanding of practical AI support tools." },
    ],
    skillLevels: [
      { label: "Beginner", percentage: 30, estimatedDuration: "2 Weeks" },
      { label: "Intermediate", percentage: 65, estimatedDuration: "4 Weeks" },
      { label: "Advanced", percentage: 100, estimatedDuration: "3 Months" },
    ],
    practiceProjects: ["AI requirement summarizer", "User story quality checker", "Process map generator", "Stakeholder Q&A assistant"],
    roadmapSteps: [
      { step: 1, phase: "Week 1-2", skillArea: "Requirement Basics", whatYouLearn: "Requirement types and traceability", whyItMatters: "Clear requirements reduce delivery rework.", recommendedResource: "BA basics course" },
      { step: 2, phase: "Week 3", skillArea: "User Stories", whatYouLearn: "Story structure and acceptance criteria", whyItMatters: "Good stories align product and delivery teams.", recommendedResource: "User story workshop" },
      { step: 3, phase: "Week 4", skillArea: "Process Mapping", whatYouLearn: "Current-state and future-state mapping", whyItMatters: "Process visibility supports better prioritization.", recommendedResource: "Process mapping toolkit" },
      { step: 4, phase: "Week 5", skillArea: "SQL Basics", whatYouLearn: "Basic querying and result interpretation", whyItMatters: "BAs need evidence-backed recommendations.", recommendedResource: "SQL fundamentals" },
      { step: 5, phase: "Week 6", skillArea: "Data Analysis", whatYouLearn: "Simple trend and anomaly interpretation", whyItMatters: "Data context improves requirement quality.", recommendedResource: "Data literacy path" },
      { step: 6, phase: "Week 7", skillArea: "AI Documentation", whatYouLearn: "Drafting BRD and summary structures", whyItMatters: "AI can accelerate documentation cycles.", recommendedResource: "AI docs workflow" },
      { step: 7, phase: "Week 8", skillArea: "Prompt Patterns", whatYouLearn: "Prompt templates for BA outputs", whyItMatters: "Prompt quality shapes consistency and accuracy.", recommendedResource: "Prompt writing for analysts" },
      { step: 8, phase: "Week 9", skillArea: "Requirement Analysis with AI", whatYouLearn: "Gap detection and ambiguity checks", whyItMatters: "AI can surface hidden requirement risks.", recommendedResource: "Requirement QA guide" },
      { step: 9, phase: "Week 10", skillArea: "Stakeholder Review", whatYouLearn: "Feedback loops and sign-off process", whyItMatters: "Human validation remains essential.", recommendedResource: "Stakeholder facilitation" },
      { step: 10, phase: "Week 11", skillArea: "Backlog Structuring", whatYouLearn: "Prioritization and dependency mapping", whyItMatters: "Structured backlogs improve delivery outcomes.", recommendedResource: "Backlog management basics" },
      { step: 11, phase: "Week 12", skillArea: "Metrics for BA", whatYouLearn: "Outcome and adoption measurements", whyItMatters: "Metrics connect analysis to business value.", recommendedResource: "Business metrics primer" },
      { step: 12, phase: "Week 13", skillArea: "Responsible AI Use", whatYouLearn: "Validation, bias checks, data sensitivity", whyItMatters: "Responsible usage protects decisions and users.", recommendedResource: "Responsible AI checklist" },
      { step: 13, phase: "Week 14", skillArea: "Portfolio Project", whatYouLearn: "AI-assisted BA workflow package", whyItMatters: "Demonstrates transition readiness with practical outputs.", recommendedResource: "BA portfolio blueprint" },
    ],
    resources: roleResources["ai-ba"],
  },
  {
    id: "ai-scrum-master",
    category: "Management",
    currentRole: "Scrum Master",
    futureRole: "AI Scrum Master",
    careerOverview:
      "Career Path: Scrum Master -> Senior Scrum Master -> AI Scrum Master -> Agile Coach. This roadmap improves planning, agile reporting, and workflow automation using AI.",
    skillsNeeded: [
      "Sprint Planning",
      "Backlog Refinement",
      "Retrospectives",
      "Agile Metrics",
      "AI Reporting",
      "Workflow Automation",
    ],
    learningTimeline: "Estimated completion: 8-14 Weeks per role",
    toolsUsed: ["Jira", "Confluence", "Miro", "Meeting assistants", "AI copilots", "Dashboard tools"],
    recommendedCertifications: [
      { name: "Professional Scrum Master", description: "Reinforces facilitation and Scrum leadership foundations." },
      { name: "SAFe Scrum Master", description: "Useful for scaled agile contexts." },
      { name: "Microsoft AI Fundamentals", description: "Builds baseline AI literacy for workflow augmentation." },
    ],
    skillLevels: [
      { label: "Beginner", percentage: 30, estimatedDuration: "2 Weeks" },
      { label: "Intermediate", percentage: 65, estimatedDuration: "4 Weeks" },
      { label: "Advanced", percentage: 100, estimatedDuration: "3 Months" },
    ],
    practiceProjects: ["AI sprint summary bot", "Blocker trend board", "Retrospective insights report", "Team health dashboard"],
    roadmapSteps: [
      { step: 1, phase: "Week 1-2", skillArea: "Scrum Core", whatYouLearn: "Roles, events, and artifacts", whyItMatters: "Strong Scrum fundamentals guide tool usage decisions.", recommendedResource: "Scrum essentials" },
      { step: 2, phase: "Week 3", skillArea: "Sprint Planning", whatYouLearn: "Scope balancing and commitment framing", whyItMatters: "Better planning reduces spillover and stress.", recommendedResource: "Sprint planning playbook" },
      { step: 3, phase: "Week 4", skillArea: "Retrospectives", whatYouLearn: "Facilitation formats and action planning", whyItMatters: "Retrospectives drive continuous improvement.", recommendedResource: "Retro facilitation toolkit" },
      { step: 4, phase: "Week 5", skillArea: "Agile Metrics", whatYouLearn: "Velocity, throughput, cycle trends", whyItMatters: "Metrics can highlight hidden process issues.", recommendedResource: "Agile metrics primer" },
      { step: 5, phase: "Week 6", skillArea: "AI Meeting Notes", whatYouLearn: "Summary workflows and action extraction", whyItMatters: "Saves time and improves follow-up quality.", recommendedResource: "AI meeting assistant guide" },
      { step: 6, phase: "Week 7", skillArea: "Blocker Intelligence", whatYouLearn: "Pattern detection in blockers", whyItMatters: "Earlier issue detection improves sprint stability.", recommendedResource: "Blocker tracking handbook" },
      { step: 7, phase: "Week 8", skillArea: "Sprint Reporting", whatYouLearn: "Concise reporting with AI support", whyItMatters: "Clear reporting improves stakeholder confidence.", recommendedResource: "Sprint report templates" },
      { step: 8, phase: "Week 9", skillArea: "Prompting for Scrum", whatYouLearn: "Role-specific prompts and boundaries", whyItMatters: "Prompt structure controls output usefulness.", recommendedResource: "Scrum prompting guide" },
      { step: 9, phase: "Week 10", skillArea: "Coaching with Data", whatYouLearn: "Using insights for team coaching", whyItMatters: "Data-informed coaching improves team growth.", recommendedResource: "Agile coaching resources" },
      { step: 10, phase: "Week 11", skillArea: "Cross-team Coordination", whatYouLearn: "Dependency communication patterns", whyItMatters: "Dependency management improves delivery flow.", recommendedResource: "Scaled agile communication" },
      { step: 11, phase: "Week 12", skillArea: "AI Governance", whatYouLearn: "Privacy and decision transparency", whyItMatters: "Responsible usage builds trust and compliance.", recommendedResource: "Responsible AI checklist" },
      { step: 12, phase: "Week 13", skillArea: "Team Ritual Optimization", whatYouLearn: "Ceremony efficiency improvements", whyItMatters: "Lean ceremonies improve focus and output.", recommendedResource: "Agile rituals optimization" },
      { step: 13, phase: "Week 14", skillArea: "Portfolio Project", whatYouLearn: "AI-supported Scrum operations package", whyItMatters: "Demonstrates practical capability to future teams.", recommendedResource: "Scrum portfolio template" },
    ],
    resources: roleResources["ai-scrum-master"],
  },
  {
    id: "ai-delivery-manager",
    category: "Management",
    currentRole: "Delivery Manager",
    futureRole: "AI-Driven Delivery Manager",
    careerOverview:
      "Delivery managers can use AI to improve planning visibility, detect schedule risk earlier, and generate clearer status communication for clients and internal stakeholders.",
    skillsNeeded: [
      "Delivery planning and resource balancing",
      "Risk tracking and mitigation planning",
      "Client communication and reporting",
      "AI status summary workflows",
      "Dashboard interpretation",
      "Insight-driven delivery governance",
    ],
    learningTimeline: "14-week delivery optimization roadmap",
    toolsUsed: ["Project dashboards", "Jira", "Sheets", "BI tools", "AI copilots", "Communication platforms"],
    recommendedCertifications: [
      { name: "PMI PMP", description: "Strengthens delivery governance and planning competency." },
      { name: "PRINCE2 Foundation", description: "Useful for structured delivery governance in enterprise contexts." },
      { name: "Microsoft AI Fundamentals", description: "Introduces AI support patterns for delivery operations." },
    ],
    skillLevels: [
      { label: "Beginner", percentage: 30, estimatedDuration: "2 Weeks" },
      { label: "Intermediate", percentage: 65, estimatedDuration: "6 Weeks" },
      { label: "Advanced", percentage: 100, estimatedDuration: "6 Months" },
    ],
    practiceProjects: ["AI delivery status reporter", "Resource heatmap dashboard", "Risk predictor sheet", "Client update assistant"],
    roadmapSteps: [
      { step: 1, phase: "Week 1-2", skillArea: "Delivery Fundamentals", whatYouLearn: "Planning and scope tracking", whyItMatters: "Foundational delivery control drives predictable outcomes.", recommendedResource: "Delivery management basics" },
      { step: 2, phase: "Week 3", skillArea: "Resource Planning", whatYouLearn: "Capacity mapping and utilization", whyItMatters: "Resource balance supports realistic commitments.", recommendedResource: "Capacity planning guide" },
      { step: 3, phase: "Week 4", skillArea: "Risk Tracking", whatYouLearn: "Risk logs and trigger indicators", whyItMatters: "Early risk detection reduces escalation.", recommendedResource: "Delivery risk playbook" },
      { step: 4, phase: "Week 5", skillArea: "Client Communication", whatYouLearn: "Clear status framing and expectations", whyItMatters: "Communication clarity strengthens trust.", recommendedResource: "Client reporting templates" },
      { step: 5, phase: "Week 6", skillArea: "AI Status Reports", whatYouLearn: "Summary generation with quality checks", whyItMatters: "AI can save time when outputs are validated.", recommendedResource: "AI reporting workflow" },
      { step: 6, phase: "Week 7", skillArea: "Delivery Dashboards", whatYouLearn: "KPI selection and trend interpretation", whyItMatters: "Dashboards support proactive management.", recommendedResource: "Dashboard design path" },
      { step: 7, phase: "Week 8", skillArea: "Prompting for Delivery", whatYouLearn: "Role-specific prompt templates", whyItMatters: "Prompt discipline improves report consistency.", recommendedResource: "Prompt templates for managers" },
      { step: 8, phase: "Week 9", skillArea: "Dependency Analysis", whatYouLearn: "Cross-team dependency mapping", whyItMatters: "Dependencies drive many delivery delays.", recommendedResource: "Dependency management toolkit" },
      { step: 9, phase: "Week 10", skillArea: "Forecasting", whatYouLearn: "Trend-based delivery forecasting", whyItMatters: "Forecasting improves decision timing.", recommendedResource: "Forecasting fundamentals" },
      { step: 10, phase: "Week 11", skillArea: "AI Insight Review", whatYouLearn: "Validate AI-generated suggestions", whyItMatters: "Human review prevents misleading recommendations.", recommendedResource: "AI output validation guide" },
      { step: 11, phase: "Week 12", skillArea: "Escalation Strategy", whatYouLearn: "Escalation paths and decision records", whyItMatters: "Escalation readiness reduces project disruption.", recommendedResource: "Escalation best practices" },
      { step: 12, phase: "Week 13", skillArea: "Governance Rhythm", whatYouLearn: "Cadence for reviews and corrective action", whyItMatters: "Consistent governance sustains delivery quality.", recommendedResource: "Delivery governance checklist" },
      { step: 13, phase: "Week 14", skillArea: "Portfolio Project", whatYouLearn: "AI-supported delivery operations board", whyItMatters: "Shows practical readiness for modern delivery roles.", recommendedResource: "Delivery portfolio template" },
    ],
    resources: roleResources["ai-delivery-manager"],
  },
  {
    id: "ai-tpm",
    category: "Management",
    currentRole: "Technical Project Manager",
    futureRole: "AI Technical Project Manager",
    careerOverview:
      "Career Path: TPM -> Senior TPM -> AI TPM -> AI Program Manager. This roadmap strengthens technical planning, dependency management, and AI lifecycle delivery.",
    skillsNeeded: [
      "SDLC",
      "Architecture Planning",
      "Delivery Management",
      "Technical Dependencies",
      "AI Lifecycle",
      "Program Management",
    ],
    learningTimeline: "Estimated completion: 8-14 Weeks per role",
    toolsUsed: ["Jira", "Confluence", "Architecture docs", "Cloud consoles", "AI copilots", "Diagramming tools"],
    recommendedCertifications: [
      { name: "PMI PMP", description: "Builds strong project delivery governance fundamentals." },
      { name: "Azure Fundamentals", description: "Supports cloud literacy for technical planning discussions." },
      { name: "AWS Cloud Practitioner", description: "Strengthens cloud architecture awareness and terminology." },
    ],
    skillLevels: [
      { label: "Beginner", percentage: 30, estimatedDuration: "2 Weeks" },
      { label: "Intermediate", percentage: 65, estimatedDuration: "6 Weeks" },
      { label: "Advanced", percentage: 100, estimatedDuration: "6 Months" },
    ],
    practiceProjects: ["Architecture note generator", "Technical risk tracker", "API dependency map", "TPM reporting dashboard"],
    roadmapSteps: [
      { step: 1, phase: "Week 1-2", skillArea: "Technical Planning", whatYouLearn: "Scope decomposition and milestones", whyItMatters: "Technical planning clarity reduces execution ambiguity.", recommendedResource: "TPM fundamentals" },
      { step: 2, phase: "Week 3", skillArea: "SDLC Fundamentals", whatYouLearn: "Design to release lifecycle", whyItMatters: "Lifecycle understanding improves planning realism.", recommendedResource: "SDLC practical guide" },
      { step: 3, phase: "Week 4", skillArea: "API Basics", whatYouLearn: "Endpoint concepts and integrations", whyItMatters: "TPMs need API literacy for coordination decisions.", recommendedResource: "API essentials" },
      { step: 4, phase: "Week 5", skillArea: "Cloud Basics", whatYouLearn: "Core cloud services and constraints", whyItMatters: "Cloud context affects timelines and architecture choices.", recommendedResource: "Cloud for TPMs" },
      { step: 5, phase: "Week 6", skillArea: "Architecture Notes", whatYouLearn: "AI-assisted design summaries", whyItMatters: "Clear architecture notes improve cross-team alignment.", recommendedResource: "Architecture documentation path" },
      { step: 6, phase: "Week 7", skillArea: "Risk Tracking", whatYouLearn: "Technical risk mapping and mitigation", whyItMatters: "Technical risks require early visibility.", recommendedResource: "Risk mapping toolkit" },
      { step: 7, phase: "Week 8", skillArea: "Prompting for TPM", whatYouLearn: "Prompt templates for technical reports", whyItMatters: "Prompt consistency improves output quality.", recommendedResource: "TPM prompt library" },
      { step: 8, phase: "Week 9", skillArea: "Dependency Management", whatYouLearn: "Service and team dependency mapping", whyItMatters: "Dependencies are frequent delivery blockers.", recommendedResource: "Dependency planning guide" },
      { step: 9, phase: "Week 10", skillArea: "Technical Reporting", whatYouLearn: "Status framing for technical and non-technical stakeholders", whyItMatters: "Dual-audience reporting improves decision speed.", recommendedResource: "Technical communication patterns" },
      { step: 10, phase: "Week 11", skillArea: "Change Management", whatYouLearn: "Impact analysis and change control", whyItMatters: "Change control prevents planning instability.", recommendedResource: "Change governance basics" },
      { step: 11, phase: "Week 12", skillArea: "Release Readiness", whatYouLearn: "Launch checklists and go-live criteria", whyItMatters: "Readiness discipline reduces avoidable incidents.", recommendedResource: "Release readiness checklist" },
      { step: 12, phase: "Week 13", skillArea: "AI Governance", whatYouLearn: "Data handling and responsible usage checks", whyItMatters: "Responsible AI usage protects credibility and users.", recommendedResource: "AI governance primer" },
      { step: 13, phase: "Week 14", skillArea: "Portfolio Project", whatYouLearn: "AI-supported TPM operating model", whyItMatters: "Portfolio evidence demonstrates role transition capability.", recommendedResource: "TPM portfolio template" },
    ],
    resources: roleResources["ai-tpm"],
  },
  {
    id: "ai-product-manager",
    category: "Product",
    currentRole: "Product Manager",
    futureRole: "AI-Driven Product Manager",
    careerOverview:
      "Product managers can integrate AI into discovery, prioritization, PRD writing, experimentation, and analytics interpretation. The focus is on outcome quality, user value, and responsible execution.",
    skillsNeeded: [
      "Product strategy and problem framing",
      "Market and user research",
      "Roadmapping and prioritization",
      "AI-assisted PRD and user story drafting",
      "AI competitor and trend analysis",
      "Analytics interpretation and iteration",
    ],
    learningTimeline: "14-week AI product leadership roadmap",
    toolsUsed: ["Product analytics tools", "Docs platforms", "Roadmap tools", "AI copilots", "Research tools"],
    recommendedCertifications: [
      { name: "Certified Scrum Product Owner", description: "Strengthens product ownership and backlog decision practices." },
      { name: "Google Data Analytics", description: "Supports metrics-driven product decision-making." },
      { name: "Microsoft AI Fundamentals", description: "Provides practical AI literacy for product planning." },
    ],
    skillLevels: [
      { label: "Beginner", percentage: 30, estimatedDuration: "2 Weeks" },
      { label: "Intermediate", percentage: 65, estimatedDuration: "6 Weeks" },
      { label: "Advanced", percentage: 100, estimatedDuration: "6 Months" },
    ],
    practiceProjects: ["AI PRD assistant", "Competitor analysis dashboard", "User insight summarizer", "Experiment tracking board"],
    roadmapSteps: [
      { step: 1, phase: "Week 1-2", skillArea: "Product Strategy", whatYouLearn: "Problem framing and value hypotheses", whyItMatters: "Strong strategy guides responsible AI usage.", recommendedResource: "Product strategy fundamentals" },
      { step: 2, phase: "Week 3", skillArea: "Market Research", whatYouLearn: "Segment analysis and opportunity mapping", whyItMatters: "Research improves roadmap confidence.", recommendedResource: "Market research playbook" },
      { step: 3, phase: "Week 4", skillArea: "User Research", whatYouLearn: "Interview synthesis and need mapping", whyItMatters: "User insight prevents feature-first decisions.", recommendedResource: "User research toolkit" },
      { step: 4, phase: "Week 5", skillArea: "Roadmapping", whatYouLearn: "Outcome-based roadmap design", whyItMatters: "Roadmaps align teams around priorities.", recommendedResource: "Roadmapping basics" },
      { step: 5, phase: "Week 6", skillArea: "Prioritization", whatYouLearn: "Impact, effort, and risk balancing", whyItMatters: "Prioritization ensures focus on high-value work.", recommendedResource: "Prioritization frameworks" },
      { step: 6, phase: "Week 7", skillArea: "AI Competitor Analysis", whatYouLearn: "AI-assisted market signal review", whyItMatters: "Faster competitive awareness supports better decisions.", recommendedResource: "Competitive analysis methods" },
      { step: 7, phase: "Week 8", skillArea: "AI PRD Creation", whatYouLearn: "Drafting structured PRDs with validation", whyItMatters: "AI can accelerate docs with human quality checks.", recommendedResource: "PRD writing templates" },
      { step: 8, phase: "Week 9", skillArea: "AI User Stories", whatYouLearn: "Story drafting and acceptance criteria refinement", whyItMatters: "Story quality improves delivery outcomes.", recommendedResource: "Story quality checklist" },
      { step: 9, phase: "Week 10", skillArea: "Analytics Insights", whatYouLearn: "Metric interpretation and opportunity spotting", whyItMatters: "Data-informed iteration improves product fit.", recommendedResource: "Product analytics intro" },
      { step: 10, phase: "Week 11", skillArea: "Experiment Design", whatYouLearn: "Hypothesis testing and experiment plans", whyItMatters: "Experiments reduce decision bias.", recommendedResource: "Experimentation playbook" },
      { step: 11, phase: "Week 12", skillArea: "Cross-functional Execution", whatYouLearn: "Alignment across design, engineering, and GTM", whyItMatters: "Execution quality depends on cross-team clarity.", recommendedResource: "Cross-functional product leadership" },
      { step: 12, phase: "Week 13", skillArea: "Responsible AI in Product", whatYouLearn: "Risk review and user trust practices", whyItMatters: "Responsible products sustain long-term value.", recommendedResource: "Responsible AI for PMs" },
      { step: 13, phase: "Week 14", skillArea: "Portfolio Project", whatYouLearn: "AI-enhanced product planning package", whyItMatters: "Portfolio artifacts communicate readiness and thinking quality.", recommendedResource: "PM portfolio guide" },
    ],
    resources: roleResources["ai-product-manager"],
  },
];

export const seoContentSections = [
  {
    id: "what-is-ai-driven-career",
    title: "What Is an AI-Driven Career?",
    paragraphs: [
      "An AI-driven career does not mean replacing your profession with a fully automated workflow. It means learning how to combine your role expertise with practical AI tools so you can work with better clarity, speed, and consistency. A developer can use AI to accelerate prototyping and debugging. A business analyst can use AI to structure documentation drafts. A project manager can use AI to summarize meetings and identify delivery patterns. In each case, the professional still makes decisions, validates quality, and remains accountable for outcomes. AI acts as a support layer, not as a complete substitute for role judgment.",
      "The most important idea is role-first adoption. Start by identifying repetitive tasks in your current workflow, then map those tasks to appropriate AI capabilities. For example, if your team spends long hours producing recurring reports, an AI-assisted reporting pattern can reduce manual formatting effort. If you frequently review stakeholder notes, summarization and action extraction can save time. If your role depends on structured decision-making, AI can help surface options faster. This role-first method prevents random tool usage and keeps learning focused on practical value.",
    ],
  },
  {
    id: "why-learn-ai-skills",
    title: "Why Professionals Should Learn AI Skills",
    paragraphs: [
      "Professionals who learn AI skills improve adaptability. Technology platforms, customer expectations, and delivery methods continue to change. Teams increasingly value people who can evaluate AI outputs, ask better questions, and convert raw suggestions into reliable actions. Learning AI skills can help you communicate more effectively with technical teams, interpret automated insights responsibly, and design workflows that reduce repetitive effort. This is useful in engineering, testing, product, operations, and management environments.",
      "AI literacy also helps professionals avoid common mistakes. Many teams adopt tools too quickly without quality guardrails, resulting in inaccurate outputs and rework. When you understand prompt clarity, data quality constraints, and validation techniques, you can use AI in a controlled way. This does not guarantee any specific career outcome, but it improves your ability to contribute to modern teams. Strong contributors are usually people who combine domain knowledge, communication skill, and technical awareness. AI literacy strengthens that combination when applied thoughtfully.",
    ],
  },
  {
    id: "future-of-ai-careers",
    title: "Future of AI Careers",
    paragraphs: [
      "The future of AI careers is likely to be hybrid, not binary. Traditional roles are not disappearing overnight. Instead, role expectations are expanding. A QA engineer may need to design AI-assisted test plans. A DevOps engineer may need to interpret anomaly alerts generated by AI tooling. A product manager may need to evaluate AI-assisted market summaries and feature proposals. The future belongs to professionals who can connect domain context with intelligent tooling while maintaining quality and ethics.",
      "Another major shift is the rise of workflow literacy. Teams are moving beyond one-off prompts and toward repeatable systems. This means professionals should learn not only how to ask AI for output, but also how to design sequences: input collection, prompt templates, review checkpoints, approval flows, and documentation standards. Roles that can design and maintain reliable workflows will continue to be valuable because businesses need predictable operations, not just isolated experiments. Reliable workflows require a clear process owner, measurable outcomes, and responsible usage rules.",
    ],
  },
  {
    id: "benefits-of-learning-ai",
    title: "Benefits of Learning AI Skills",
    paragraphs: [
      "Learning AI skills can provide several practical benefits. First, it can improve productivity when applied to repetitive tasks such as summarization, formatting, categorization, and early-stage analysis. Second, it can improve decision quality by helping you compare alternatives and generate structured viewpoints before discussion. Third, it can improve communication quality when you use AI to draft clearer updates, meeting notes, or documentation that you later review and refine. These benefits are most visible when teams use AI with clear standards.",
      "There are also long-term learning benefits. As you practice AI-assisted workflows, you build better problem decomposition habits. You begin to define inputs clearly, specify expected output format, and measure whether the result is useful. These habits are transferable across projects and roles. Even when tools change, the ability to frame problems, validate outputs, and communicate tradeoffs remains highly relevant. This is why AI learning should be approached as capability building, not just tool familiarity.",
    ],
  },
  {
    id: "choose-right-roadmap",
    title: "How to Choose the Right Roadmap",
    paragraphs: [
      "Choosing the right roadmap starts with your current role responsibilities. If you work mainly on software delivery, the AI Engineer or AI DevOps pathways may be more relevant. If you focus on quality outcomes, the AI QA route can offer a stronger transition. If your daily work centers on planning, communication, and decision support, the AI PM, AI BA, AI Scrum Master, or AI Delivery Manager pathways may fit better. Product-focused professionals may benefit from the AI Product Manager path, especially for research, prioritization, and documentation workflows.",
      "After identifying a role direction, assess your current baseline in coding, tools, and process knowledge. Beginners should start with fundamentals and avoid rushing into advanced frameworks. Intermediate learners can add AI workflow patterns and practical project tasks. Advanced learners can focus on governance, metrics, and production-level reliability. This staged approach helps you avoid skill gaps and builds confidence through incremental progress. The best roadmap is the one you can follow consistently with realistic time commitments and regular practice.",
    ],
  },
  {
    id: "beginner-vs-intermediate",
    title: "Beginner vs Intermediate Paths",
    paragraphs: [
      "Beginner paths focus on core language, process, and role foundations. For technical tracks, this usually means basic coding, API understanding, and version control. For non-coding tracks, it means fundamentals of planning, analysis, communication, and documentation quality. At this stage, AI usage should be simple: generate summaries, draft checklists, and compare options. The goal is to understand where AI helps and where manual review is still essential.",
      "Intermediate paths introduce workflow depth. Learners begin building repeatable systems with clear input rules, output formats, and quality checks. Technical learners may explore orchestration, retrieval, testing, and deployment patterns. Management and analysis learners may design AI-assisted reporting systems, structured review loops, and role-specific prompt libraries. The key difference is reliability: beginners experiment with tools, while intermediate learners design stable workflows that teams can reuse.",
    ],
  },
  {
    id: "career-transition-guidance",
    title: "Career Transition Guidance",
    paragraphs: [
      "Career transitions are more sustainable when approached as a staged upgrade rather than a complete identity reset. Start by integrating AI into your current responsibilities, then expand scope gradually. For example, a QA engineer can first automate test documentation with AI, then move into AI-assisted test generation, and later contribute to quality intelligence dashboards. A project manager can begin with AI meeting summaries, then build risk reporting workflows, and eventually shape program-level insight systems.",
      "Build proof of capability through practical artifacts. Instead of listing only course completions, show examples of workflows you designed: templates, dashboards, checklists, and mini projects. Keep a short write-up for each artifact describing the problem, your approach, validation method, and lessons learned. This demonstrates applied thinking and accountability. Transition readiness is often evaluated by evidence of practical problem-solving, not by tool names alone. Consistency, clarity, and responsible implementation matter across all AI-driven career pathways.",
    ],
  },
];

export const faqItems = [
  {
    question: "Can beginners learn AI?",
    answer:
      "Yes. Beginners can start with role-specific fundamentals and gradually adopt AI workflows through guided practice.",
  },
  {
    question: "Do I need coding experience?",
    answer:
      "Coding is useful for technical tracks, but non-coding roles can still benefit from AI through documentation, analysis, reporting, and planning workflows.",
  },
  {
    question: "Which AI roadmap is best for non-coders?",
    answer:
      "AI-driven pathways for Project Manager, Business Analyst, Scrum Master, Delivery Manager, and Product Manager are strong starting options for non-coding professionals.",
  },
  {
    question: "Will AI replace jobs?",
    answer:
      "AI is changing tasks and expectations across roles. Professionals who build AI-assisted skills can adapt more effectively to evolving workflows.",
  },
  {
    question: "How long does it take to become AI-ready?",
    answer:
      "Timeframes vary by role, baseline skills, and learning consistency. A structured roadmap with regular project practice can help accelerate readiness.",
  },
  {
    question: "Which certifications are valuable?",
    answer:
      "Valuable certifications depend on your role path. Foundation AI certifications, cloud AI certifications, and role-specific management or analytics credentials can all be useful.",
  },
];

export const adsenseDisclaimer =
  "Course availability and pricing are managed by Udemy and may change over time.";
