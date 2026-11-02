import { createQuestion as q } from "@/data/questionHelpers";
import type { Lesson } from "@/data/aiCourse/types";

export const mlFrameworks: Lesson = {
  slug: "ml-frameworks",
  title: "Machine learning frameworks: scikit-learn, PyTorch, TensorFlow and Hugging Face",
  summary:
    "The frameworks used to train and run your own machine learning models: scikit-learn for everyday predictions on tables of data, PyTorch and TensorFlow/Keras for deep learning, and Hugging Face for ready-made pre-trained models. Each with a short example and when to use it.",
  minutes: 20,
  objectives: [
    "Explain when you need a machine learning framework instead of an LLM API",
    "Recognise what scikit-learn, PyTorch, TensorFlow/Keras and Hugging Face are each best at",
    "Read a simple training example and understand each step",
  ],
  blocks: [
    { type: "h2", id: "when", text: "When do you need these frameworks?" },
    { type: "diagram", id: "ml-framework-picker", caption: "Pick the framework by your data: tables suit scikit-learn, ready-made text and image models suit Hugging Face, custom neural networks suit PyTorch or Keras, and writing tasks suit an LLM API." },
    {
      type: "p",
      text: "Large language models through an API can do a lot without any training. But many valuable AI tasks are about **predicting something from your own data**: will this customer leave, how much will this house sell for, is this transaction fraud? For those, you usually **train your own model** with a machine learning framework. These models are small, cheap to run, fast, and often more accurate on your specific data than a general LLM.",
    },
    {
      type: "table",
      headers: ["Use an LLM API when…", "Train your own model when…"],
      rows: [
        ["The task is about language: writing, summarising, answering questions", "The task is a prediction from structured data (numbers, categories)"],
        ["You have few or no labelled examples", "You have thousands of labelled historical examples"],
        ["Flexibility matters more than cost per call", "You need very cheap, very fast predictions at high volume"],
        ["Outputs are text for people to read", "Outputs are numbers or labels for other systems"],
      ],
    },

    { type: "h2", id: "scikit-learn", text: "scikit-learn: everyday machine learning" },
    {
      type: "p",
      text: "**scikit-learn** is the most popular Python library for classic machine learning on tables of data. It includes dozens of proven algorithms with the same simple pattern: create a model, `fit` it on examples, then `predict`. Start here for most business prediction tasks.",
    },
    {
      type: "example",
      title: "Predicting which customers might cancel (churn)",
      input:
        'import pandas as pd\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.ensemble import RandomForestClassifier\nfrom sklearn.metrics import accuracy_score\n\ndata = pd.read_csv("customers.csv")      # one row per customer, numeric columns\nX = data.drop(columns=["churned"])       # inputs: months as customer, support calls...\ny = data["churned"]                      # what to predict: 1 = left, 0 = stayed\n\n# Keep 20% of customers aside to test on data the model has never seen\nX_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)\n\nmodel = RandomForestClassifier()\nmodel.fit(X_train, y_train)                          # learn from examples\nprint(accuracy_score(y_test, model.predict(X_test)))  # check on unseen customers',
      output: "Ten lines take you from a spreadsheet to a working prediction model. The same pattern works for prices, fraud, demand and many other business questions.",
      note: "Tip: for large tables, the related libraries XGBoost and LightGBM are often even more accurate and use the same fit/predict style.",
    },

    { type: "h2", id: "pytorch", text: "PyTorch: flexible deep learning" },
    {
      type: "p",
      text: "**PyTorch** (originally from Meta, now run by the PyTorch Foundation) is the most widely used framework for **deep learning**: neural networks for images, sound, text and custom models. Most AI research and most modern open models, including large language models, are built with PyTorch.",
    },
    {
      type: "example",
      title: "The training loop: how a neural network learns",
      input:
        "import torch\nfrom torch import nn\n\n# A small neural network: 10 inputs → 32 hidden units → 1 output\nmodel = nn.Sequential(nn.Linear(10, 32), nn.ReLU(), nn.Linear(32, 1))\nloss_fn = nn.BCEWithLogitsLoss()                       # measures how wrong we are\noptimizer = torch.optim.Adam(model.parameters(), lr=0.001)\n\nfor inputs, labels in train_loader:      # batches of training examples\n    predictions = model(inputs)          # 1. guess\n    loss = loss_fn(predictions, labels)  # 2. measure the error\n    optimizer.zero_grad()\n    loss.backward()                      # 3. work out how to adjust each weight\n    optimizer.step()                     # 4. adjust the weights a little",
      output: "Guess, measure the error, adjust, repeat: the same loop from Lesson 2, written in code. PyTorch gives you full control over every step.",
    },

    { type: "h2", id: "tensorflow", text: "TensorFlow and Keras: deep learning for production" },
    {
      type: "p",
      text: "**TensorFlow** (from Google) is another major deep learning framework, strong in production deployment, including mobile and edge devices through **LiteRT** (previously called TensorFlow Lite). **Keras** is a simpler, high-level way to build neural networks; Keras 3 can run on TensorFlow, PyTorch or JAX underneath.",
    },
    {
      type: "example",
      title: "The same kind of model in Keras",
      input:
        'import keras\n\nmodel = keras.Sequential([\n    keras.layers.Dense(32, activation="relu"),\n    keras.layers.Dense(1, activation="sigmoid"),\n])\nmodel.compile(optimizer="adam", loss="binary_crossentropy", metrics=["accuracy"])\nmodel.fit(X_train, y_train, epochs=10, validation_split=0.2)   # Keras runs the loop for you',
      output: "Keras hides the training loop, which makes it friendly for beginners. PyTorch shows the loop, which gives researchers more control.",
    },

    { type: "h2", id: "hugging-face", text: "Hugging Face: thousands of ready-made models" },
    {
      type: "p",
      text: "**Hugging Face** is a platform and set of libraries for sharing and using pre-trained models. Its **Transformers** library lets you download and use models for text, images and audio in a few lines, and its **Hub** hosts hundreds of thousands of models, including open models published by Meta, Google, Mistral, Qwen and others.",
    },
    {
      type: "example",
      title: "Sentiment analysis without training anything",
      input:
        'from transformers import pipeline\n\nclassifier = pipeline("sentiment-analysis")   # downloads a small pre-trained model\nprint(classifier("The delivery was late and the box was damaged."))\n# [{\'label\': \'NEGATIVE\', \'score\': 0.99}]',
      output: "A pre-trained model does the job immediately. You can also fine-tune these models on your own examples for better accuracy on your data.",
    },

    { type: "h2", id: "compare", text: "Which one should you use?" },
    {
      type: "table",
      headers: ["Framework", "Best for", "Example use", "Beginner-friendly?"],
      rows: [
        ["scikit-learn", "Predictions from tables of data", "Churn, credit risk, demand forecasting, spam filters", "Yes, very"],
        ["XGBoost / LightGBM", "Top accuracy on large tables", "Fraud detection, pricing, ranking", "Yes"],
        ["PyTorch", "Custom deep learning and research", "Image recognition, custom neural networks, training LLMs", "Medium"],
        ["TensorFlow / Keras", "Deep learning in production and on devices", "Mobile image classification, large-scale training", "Keras: yes"],
        ["Hugging Face Transformers", "Using and fine-tuning pre-trained models", "Sentiment, translation, classification, open LLMs", "Yes"],
      ],
    },
    {
      type: "callout",
      tone: "tip",
      title: "A learning path",
      text: "Learn scikit-learn first: it teaches the core ideas of training, testing and overfitting with little code. Then try Hugging Face pipelines. Move to PyTorch when you need custom neural networks.",
    },

    { type: "h2", id: "for-your-role", text: "What this means for your role" },
    {
      type: "roles",
      notes: {
        dev: "Reach for scikit-learn for structured predictions before reaching for an LLM; it is cheaper, faster and easier to test. Learn PyTorch when you need deep learning.",
        qa: "Test trained models on a separate test set and on slices of data (Lesson 11), and watch for data drift after release.",
        ba: "Spot prediction tasks in your processes (who will churn, which invoices are risky): these often suit a trained model better than an LLM.",
        lead: "Decide where trained models and LLMs each fit in your architecture, and plan how models are retrained and versioned.",
        pm: "Trained models need historical labelled data and retraining over time; include data preparation and retraining in plans.",
        sm: "Machine learning work is experimental; plan it as time-boxed experiments with clear accuracy targets (Lesson 35).",
      },
    },
    {
      type: "try",
      title: "Try it: run your first model",
      steps: [
        "Open a free Google Colab notebook (colab.research.google.com).",
        "Run the Hugging Face sentiment example with three of your own sentences.",
        "Change one sentence to be sarcastic and see whether the model gets it right. Note what that tells you about model limits.",
      ],
    },
  ],
  takeaways: [
    "Train your own model for predictions from structured data; use LLM APIs for language tasks.",
    "scikit-learn is the best start for everyday predictions; XGBoost and LightGBM for top accuracy on tables.",
    "PyTorch is the most widely used deep learning framework; TensorFlow/Keras is strong for production and devices.",
    "Hugging Face gives you thousands of pre-trained models to use or fine-tune in a few lines.",
  ],
  glossary: [
    { term: "Deep learning", definition: "Machine learning with neural networks of many layers, used for images, audio and language." },
    { term: "Pre-trained model", definition: "A model already trained on large data that you can use directly or fine-tune." },
    { term: "Fine-tuning", definition: "Training a pre-trained model further on your own examples." },
    { term: "Test set", definition: "Data kept aside during training to check how the model performs on new examples." },
  ],
  quiz: [
    q("aic-40-1", "You want to predict which customers will cancel, using 50,000 rows of historical account data. What fits best?", ["A trained model with scikit-learn or XGBoost", "Asking an LLM about each customer", "A vector database", "An agent framework"], "A", "Structured predictions with lots of labelled history suit classic ML.", "when", "easy"),
    q("aic-40-2", "What is PyTorch mainly used for?", ["Building and training deep learning models", "Storing documents", "Monitoring API costs", "Writing web pages"], "A", "PyTorch is the leading deep learning framework.", "pytorch", "easy"),
    q("aic-40-3", "Why keep a test set aside?", ["To check performance on data the model has never seen", "To make training faster", "Because the framework requires it", "To store the model"], "A", "It reveals overfitting before release.", "scikit-learn", "easy"),
    q("aic-40-4", "What does a Hugging Face pipeline let you do?", ["Use a pre-trained model in a few lines without training", "Train a model from scratch only", "Deploy to the Apple App Store", "Replace all databases"], "A", "Pipelines wrap ready-made models for common tasks.", "hugging-face", "easy"),
    q("aic-40-5", "What is LiteRT?", ["Google's runtime for running models on mobile and edge devices, previously TensorFlow Lite", "A vector database", "A prompt template", "A type of GPU"], "A", "TensorFlow Lite was renamed LiteRT.", "tensorflow", "medium"),
  ],
  related: [
    { href: "/ai-skills-course/how-machines-learn", label: "Lesson 2: How machines learn" },
    { href: "/practice-tests/ai-skills", label: "AI skills practice tests" },
  ],
};
