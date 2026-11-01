import { createQuestion as q } from "@/data/questionHelpers";
import type { Lesson } from "@/data/aiCourse/types";

export const howMachinesLearn: Lesson = {
  slug: "how-machines-learn",
  title: "How machines learn: data, training and models",
  summary:
    "What training data is, how a model improves by correcting its mistakes, the three main types of learning, and why good data matters more than clever algorithms.",
  minutes: 14,
  objectives: [
    "Describe the training loop in plain words",
    "Explain supervised, unsupervised and reinforcement learning with an example of each",
    "Understand overfitting and why we test on data the model has never seen",
  ],
  blocks: [
    { type: "h2", id: "learning-from-examples", text: "Learning from examples" },
    {
      type: "p",
      text: "Think about how a child learns to recognise dogs. Nobody gives them a rulebook. They see many dogs, someone says \"dog\", they guess wrong sometimes (\"that's a cat\"), and they adjust. After enough examples they recognise dogs they have never seen before.",
    },
    {
      type: "p",
      text: "Machine learning works in a similar way. A model starts out knowing nothing useful. It sees an example, makes a guess, compares the guess with the right answer, and adjusts its internal settings slightly to be less wrong next time. Repeat this millions of times and the model becomes good at the task.",
    },
    { type: "diagram", id: "training-loop", caption: "The training loop: predict, measure the error, adjust, repeat. Training stops when the model is good enough on data it has not seen." },
    {
      type: "callout",
      tone: "idea",
      title: "Parameters: the model's adjustable settings",
      text: "Inside a model are numbers called parameters (or weights). Training is the process of nudging those numbers so the model's guesses get closer to the right answers. Large language models have billions of them, which is why training them takes huge amounts of computing power.",
    },

    { type: "h2", id: "data", text: "Data: the fuel" },
    {
      type: "p",
      text: "A model can only learn what is in its data. If the examples are wrong, missing or one-sided, the model will be too. This is why experienced teams say that better data usually beats a cleverer algorithm.",
    },
    {
      type: "table",
      headers: ["Data problem", "What happens", "Example"],
      rows: [
        ["Too few examples", "The model guesses poorly", "A support bot trained on 50 tickets"],
        ["Wrong labels", "The model learns the wrong lesson", "Angry emails labelled \"happy\""],
        ["Unbalanced data", "The model ignores rare cases", "Fraud is 0.1% of transactions, so \"never fraud\" looks 99.9% accurate"],
        ["Biased history", "The model repeats past unfairness", "Hiring data that reflects past discrimination"],
        ["Out of date", "The model misses new patterns", "Customer behaviour after a big product change"],
      ],
    },

    { type: "h2", id: "three-types", text: "The three main ways machines learn" },
    {
      type: "list",
      items: [
        "**Supervised learning**: learning from examples that come with the right answer (labels). Predict house prices from past sales, or classify emails as spam or not. This is the most common type in business.",
        "**Unsupervised learning**: finding structure in data with no labels. Group customers into segments with similar behaviour, or flag transactions that look unusual.",
        "**Reinforcement learning**: learning by trial and error with rewards. A system tries actions, gets a reward or penalty, and learns which actions lead to better results over time. It is used in games and robotics, and to fine-tune language models using human feedback.",
      ],
    },
    {
      type: "example",
      title: "Same business, three types of learning",
      input: "An online shop wants to use its data.",
      output:
        "Supervised: predict whether an order will be returned, using past orders labelled returned or kept.\nUnsupervised: discover groups of customers with similar shopping habits.\nReinforcement: learn which order to show product recommendations in, based on what people click.",
    },

    { type: "h2", id: "overfitting", text: "Overfitting: memorising instead of learning" },
    {
      type: "p",
      text: "A student who memorises last year's exam answers will do perfectly on last year's paper and badly on a new one. Models can do the same thing: they become so tuned to their training examples that they fail on new data. This is called **overfitting**.",
    },
    {
      type: "p",
      text: "To catch it, teams split their data. The model learns from the **training set**, settings are tuned on a **validation set**, and the final check uses a **test set** the model has never seen. Only the test result tells you how the model is likely to perform in the real world.",
    },
    {
      type: "callout",
      tone: "warning",
      title: "Watch for \"99% accurate\"",
      text: "A high accuracy number means little on its own. Ask: accurate on which data, measured how, and how does it do on the rare cases that matter most? A fraud model that never flags fraud can still be 99.9% accurate.",
    },

    { type: "h2", id: "training-vs-using", text: "Training versus using a model" },
    {
      type: "p",
      text: "Training happens once, or every so often, and is expensive. Using the trained model to answer a question is called **inference** and happens every time someone uses the feature. Most teams today do not train large models themselves; they use models trained by companies such as OpenAI, Anthropic or Google, and focus on applying them well. That is exactly what the rest of this course teaches.",
    },

    { type: "h2", id: "for-your-role", text: "What this means for your role" },
    {
      type: "roles",
      notes: {
        dev: "Expect to spend more time on data pipelines and evaluation than on model code. Keep training, validation and test data separate, and never let test data leak into training.",
        qa: "Test data is your territory. Build test sets that include rare and difficult cases, and report results per category, not only one overall accuracy number.",
        ba: "When someone proposes an ML feature, ask early: what data do we have, who labels it, how good is it, and does it represent all our users fairly?",
        lead: "Choose the simplest approach that meets the need. Many problems are solved with an existing model plus good data, without training anything new.",
        pm: "Data collection and labelling are real work with real cost and time. Include them in plans and estimates, along with time to evaluate results.",
        sm: "Model work is experimental. Make learning visible: track experiments, what was tried and what changed, just like any other piece of work on the board.",
      },
    },
    {
      type: "try",
      title: "Try it: spot the data problem",
      steps: [
        "Pick a decision your organisation makes repeatedly, such as approving a request or prioritising a ticket.",
        "Imagine training a model on the last two years of those decisions.",
        "List two ways the historical data could be wrong, incomplete or unfair, and how you would check for each.",
      ],
    },
  ],
  takeaways: [
    "Models learn by repeatedly predicting, measuring their error and adjusting their parameters.",
    "Data quality matters more than algorithm choice: models learn what is in the data, including its mistakes and biases.",
    "Supervised learning uses labelled examples, unsupervised finds structure, reinforcement learns from rewards.",
    "Always judge a model on test data it has never seen, and look beyond a single accuracy number.",
  ],
  glossary: [
    { term: "Training data", definition: "The examples a model learns from." },
    { term: "Label", definition: "The correct answer attached to a training example." },
    { term: "Overfitting", definition: "When a model memorises its training data and performs poorly on new data." },
    { term: "Inference", definition: "Using a trained model to produce an output for a new input." },
  ],
  quiz: [
    q("aic-2-1", "What happens in each step of the training loop?", ["The model predicts, the error is measured and the parameters are adjusted", "A programmer adds a new rule", "The model is deleted and rebuilt", "Users rate the software in an app store"], "A", "Training repeats predict, measure and adjust until the model performs well.", "training", "easy"),
    q("aic-2-2", "Grouping customers by similar behaviour without any labels is an example of:", ["Unsupervised learning", "Supervised learning", "Reinforcement learning", "Traditional rules"], "A", "Finding structure in unlabelled data is unsupervised learning.", "types", "easy"),
    q("aic-2-3", "A model scores 99% on its training data but 60% on new data. What is the likely problem?", ["Overfitting", "Too much test data", "The model is too simple", "Inference is too slow"], "A", "Doing well on training data and badly on new data is the classic sign of overfitting.", "overfitting", "medium"),
    q("aic-2-4", "Why can 99.9% accuracy be misleading for a fraud model?", ["If fraud is very rare, a model that never flags fraud is still 99.9% accurate", "Fraud models cannot be measured", "Accuracy is always below 90% in real life", "Accuracy only applies to images"], "A", "With rare events, overall accuracy hides whether the model catches the cases that matter.", "evaluation", "medium"),
    q("aic-2-5", "What is inference?", ["Using a trained model to produce an output for new input", "Labelling the training data", "Splitting data into training and test sets", "Writing rules by hand"], "A", "Inference is the everyday use of a trained model.", "terms", "easy"),
  ],
  related: [{ href: "/practice-tests/ai-skills/ai-ml-fundamentals-practice-test", label: "AI and ML fundamentals practice test" }],
};
