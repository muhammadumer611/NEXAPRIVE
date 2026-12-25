// Starting content. Every fact was checked against the repository on 25 December 2026.
// After the first seed, the admin area is the place to edit content.
const gh = (repo: string, path = "") => `https://github.com/muhammadumer611/${repo}${path}`;
const churn = gh("Telco-Customer-Churn", "/blob/953237d/Telco_Customer_Churn_Prediction.ipynb");
const attendu = gh("QR-Code-Based-Attendance-System", "/blob/a2426a0");
const roomify = gh("roomify-studio", "/blob/934006a");
const bot = gh("ai_chatBot", "/blob/33f5446/ai-chatbot/backend");

export const categories = [
  { slug: "ai-machine-learning", name: "AI & Machine Learning", intro: "Models I trained, scored on data they had not seen, and wrote up with their weak spots.", body: "My machine learning work so far is supervised learning on tabular data with Scikit-learn. I compare several models on one held-out test set, then check the score against the simplest possible guess.\n\nThat habit matters. A classifier that is right 80% of the time sounds strong until you learn that always giving the same answer is right 72% of the time." },
  { slug: "generative-ai", name: "Generative AI & NLP", intro: "Applications built around language models, from one that runs on my own computer to one that redesigns a room.", body: "I build the software around a language model: the API, the interface, and what happens when the model is slow, offline or missing a key.\n\nMy chatbot runs Qwen 2.5 locally through Ollama, so no message leaves the machine. In Roomify, a model proposes changes to a 3D room, and a rule-based engine takes over when no model is configured." },
  { slug: "deep-learning", name: "Deep Learning & Computer Vision", intro: "My final-year research: when an AI describes an X-ray, how much of the report is true?", body: "My deep learning work centres on medical images. My final-year team studies vision-language models, which look at a chest X-ray and write a report about it.\n\nI have also experimented with ResNet18, ResNet50 and EfficientNet-B0. That code is not public yet, so I list it without results." },
  { slug: "android", name: "Android Development", intro: "Where I started: Kotlin apps with real screens, local storage and Firebase behind them.", body: "Android taught me to finish things. An app needs sign-in, empty states, permissions and somewhere to keep its data before anyone can use it.\n\nI write Kotlin with XML layouts, and use SharedPreferences for small local data and Firebase when several people share it." },
  { slug: "web-development", name: "Web & Full-Stack", intro: "Management systems, a 3D design studio and the tools behind them.", body: "I build web applications end to end, usually with React or Next.js in front and FastAPI, Express or PHP behind.\n\nMost of them are management systems. They look simple and are full of rules: who can see what, which bed is free, what a student still owes." },
  { slug: "data-science", name: "Data Science", intro: "Cleaning, exploring and explaining data before any model sees it.", body: "Most of a data project happens before the model. I use Pandas and NumPy to clean and reshape data, and Seaborn and Matplotlib to look at it.\n\nMy churn project shows why this stage matters: one column read as text turned 20 features into 6,560." },
  { slug: "desktop", name: "Desktop & Coursework", intro: "University projects in C#, SQL Server and plain HTML.", body: "", hasPage: false },
].map((c, i) => ({ hasPage: true, ...c, order: (i + 1) * 10 }));

const tech = (group: string, names: string[], learning = false) => names.map((name) => ({ name, group, learning }));
export const technologies = [
  ...tech("Languages", ["Python", "Kotlin", "JavaScript", "TypeScript", "SQL", "PHP", "C#", "HTML & CSS"]),
  ...tech("Data & machine learning", ["Scikit-learn", "Pandas", "NumPy", "Matplotlib", "Seaborn", "Jupyter"]),
  ...tech("Generative AI", ["Ollama", "Qwen 2.5", "OpenAI API"]),
  ...tech("Web & backend", ["Next.js", "React", "FastAPI", "Express", "Tailwind CSS", "React Three Fiber", "Vite"]),
  ...tech("Mobile", ["Android SDK", "XML layouts", "Bluetooth Low Energy", "MVVM"]),
  ...tech("Databases & services", ["Firebase", "MongoDB", "MySQL", "SQL Server"]),
  ...tech("Learning now", ["PyTorch", "TensorFlow", "OpenCV", "RAG", "LangChain", "Vector databases", "AI agents"], true),
].map((t, i) => ({ ...t, order: i }));

type Seed = {
  slug: string; title: string; tagline: string; summary: string;
  status: "COMPLETE" | "WORKING" | "EXPERIMENTAL" | "ONGOING" | "COURSEWORK"; tier: "FEATURED" | "SELECTED" | "COLLECTION";
  categories: string[]; technologies: string[]; sourceUrl?: string; liveUrl?: string; sourceNote?: string;
  sections?: { title: string; body: string }[]; facts?: { label: string; value: string; url: string }[];
  images?: { path: string; alt: string; width: number; height: number }[];
};
const img = (name: string, alt: string, width = 1440, height = 900) => ({ path: `/work/${name}.webp`, alt, width, height });
const notPublic = "The source is not public yet, so this entry has no technical claims.";

export const projects: Seed[] = [
  {
    slug: "radtrust", title: "RadTrust", tagline: "Measuring what AI invents in X-ray reports",
    summary: "My final-year team research: Quantifying Hallucination in VLM Generated Radiology Reports. It asks how often a report states something the image does not show, and how often it leaves out something it does.",
    status: "ONGOING", tier: "FEATURED", categories: ["deep-learning", "generative-ai"], technologies: [],
    sourceNote: "This is ongoing team research. There is no public repository, paper or result yet.",
    images: [{ path: "/scan-large.webp", alt: "Abstract drawing that resembles a chest X-ray. It is an illustration, not a real scan.", width: 1920, height: 2320 }],
    sections: [
      { title: "The problem", body: "Vision-language models write fluent radiology reports. Fluency hides errors: a report can describe a finding that is not in the image, or say nothing about one that is." },
      { title: "The approach", body: "Look at the report one sentence at a time, estimate how uncertain the model was about each sentence, and measure errors separately for each condition instead of reporting one overall score." },
      { title: "Where it stands", body: "Work in progress. The research page explains each part and marks what is ongoing and what is planned." },
    ],
  },
  {
    slug: "telco-customer-churn", title: "Telco Customer Churn", tagline: "Five models, one test set, and an honest baseline",
    summary: "A comparison of five classifiers that predict which telecom customers will leave, using 7,043 records from the IBM Telco dataset.",
    status: "COMPLETE", tier: "FEATURED", categories: ["ai-machine-learning", "data-science"], technologies: ["Python", "Scikit-learn", "Pandas", "NumPy", "Matplotlib", "Seaborn", "Jupyter"],
    sourceUrl: gh("Telco-Customer-Churn"),
    images: [img("churn-accuracy", "Bar chart from the notebook comparing the accuracy of five models", 691, 495), img("churn-features", "Bar chart from the notebook showing the ten most important features", 1042, 528)],
    sections: [
      { title: "The problem", body: "Keeping a customer is easier when you know who is about to leave. The dataset has 33 columns for each customer, covering contract, services, charges and whether they left." },
      { title: "The approach", body: "I removed identifiers and columns that give the answer away, encoded the rest, and held back 20% of customers for testing. Then I trained logistic regression, KNN, a decision tree, a random forest and naive Bayes on the same split." },
      { title: "Results", body: "The random forest scored highest, with 80.4% accuracy. Always predicting that a customer stays scores 71.6%, so the real gain is 8.8 points. The forest found 52% of the customers who left." },
      { title: "Limitations", body: "The total charges column was read as text, so encoding it created thousands of columns that carry little meaning. Logistic regression also stopped before it converged. I plan to convert the column to a number and run the comparison again." },
    ],
    facts: [
      { label: "Records", value: "7,043 customers, 1,409 held out for testing", url: churn }, { label: "Best accuracy", value: "80.4%, random forest", url: churn },
      { label: "Baseline", value: "71.6%, from 1,009 of 1,409 test customers who stayed", url: churn }, { label: "Recall on customers who left", value: "52%, random forest", url: churn },
      { label: "Columns after encoding", value: "6,560", url: churn },
    ],
  },
  {
    slug: "attendu", title: "AttendU", tagline: "Attendance that checks you are in the room",
    summary: "A Kotlin attendance app for universities, with separate areas for admins, teachers and students. The teacher's phone broadcasts a session token over Bluetooth, and a student can mark attendance only when their phone detects it nearby.",
    status: "COMPLETE", tier: "FEATURED", categories: ["android"], technologies: ["Kotlin", "Android SDK", "XML layouts", "Firebase", "Bluetooth Low Energy", "MVVM"],
    sourceUrl: gh("QR-Code-Based-Attendance-System"),
    images: [img("attendu-teacher", "Teacher dashboard with actions for attendance, notes, assignments and results", 720, 1600), img("attendu-admin", "Admin dashboard with student, teacher, department and class management", 720, 1600), img("attendu-roles", "Role selection screen for admin, teacher and student", 720, 1600)],
    sections: [
      { title: "The problem", body: "Paper registers take class time, and a student can answer for a friend who is not there." },
      { title: "How it works", body: "Each session gets a random 128-bit token, which the teacher's phone advertises over Bluetooth Low Energy. A student's phone must detect the same token three times within five seconds, at -70 dBm or stronger, before the attendance button works. The app also creates a QR code for the session." },
      { title: "Architecture", body: "Kotlin with XML layouts, view models and repositories. Firebase handles sign-in, and Cloud Firestore stores classes, sessions and attendance records." },
      { title: "Limitations", body: "Signal strength is only a rough measure of distance. Students cannot scan the QR code yet, so Bluetooth does the checking. The database rules need to be stricter before a real university could use it." },
    ],
    facts: [
      { label: "Session token", value: "128 random bits for each session", url: `${attendu}/app/src/main/java/com/university/attendance/BleAttendanceManager.kt` },
      { label: "Proximity rule", value: "3 detections in 5 seconds at -70 dBm or stronger", url: `${attendu}/app/src/main/java/com/university/attendance/BleAttendanceManager.kt` },
      { label: "Roles", value: "Admin, teacher and student", url: `${attendu}/README.md` },
    ],
  },
  {
    slug: "roomify-studio", title: "Roomify Studio", tagline: "Arrange a room in 3D, then ask AI to rethink it",
    summary: "A browser-based interior design studio. You place and move furniture in a 3D room, change its materials, and ask an AI designer for a new arrangement.",
    status: "EXPERIMENTAL", tier: "FEATURED", categories: ["web-development", "generative-ai"], technologies: ["Next.js", "React", "TypeScript", "React Three Fiber", "OpenAI API", "Tailwind CSS"],
    sourceUrl: gh("roomify-studio"),
    images: [img("roomify-editor", "The Roomify editor: a 3D living room between a furniture catalogue and an object inspector", 1440, 872), img("roomify-home", "The Roomify home page with the heading Design spaces worth living in", 1440, 840)],
    sections: [
      { title: "How it works", body: "The editor has a furniture catalogue, a 3D scene and an inspector for position, rotation, scale and finish. The AI designer sends the room to a server route, which asks an OpenAI model for a small set of changes in a fixed format." },
      { title: "When the AI is unavailable", body: "If no API key is set, the app switches to a rule-based design engine that runs locally. The feature keeps working, with simpler suggestions." },
      { title: "Limitations", body: "This is an early version. Projects are not saved to a database yet, it has no automated tests, and it is not deployed." },
    ],
    facts: [
      { label: "AI route", value: "Checks each request before calling the model", url: `${roomify}/src/app/api/ai/design/route.ts` },
      { label: "Fallback", value: "Local design engine when no key is set", url: `${roomify}/src/lib/ai/provider.ts` },
    ],
  },
  {
    slug: "local-ai-chatbot", title: "Local AI Chatbot", tagline: "A chat assistant that never leaves your machine",
    summary: "A small chat application that runs the Qwen 2.5 language model on your own computer through Ollama, with a FastAPI backend and a plain web interface.",
    status: "WORKING", tier: "FEATURED", categories: ["generative-ai", "ai-machine-learning"], technologies: ["Python", "FastAPI", "Ollama", "Qwen 2.5", "JavaScript", "HTML & CSS"],
    sourceUrl: gh("ai_chatBot"), images: [img("chatbot", "The chat window, with a greeting from the local assistant", 940, 860)],
    sections: [
      { title: "How it works", body: "The page sends a message to a FastAPI endpoint, which passes it to Ollama and returns the reply. The 1.5B version of Qwen 2.5 is the default, and an environment variable can change it." },
      { title: "When something fails", body: "The backend gives a different answer when Ollama is not running, when the model takes longer than 60 seconds, and when the reply is unusable. The person sees what went wrong instead of a blank screen." },
      { title: "Limitations", body: "Each message is sent alone, so the assistant does not remember the conversation. Replies arrive all at once instead of word by word." },
    ],
    facts: [
      { label: "Default model", value: "qwen2.5:1.5b", url: `${bot}/app/services/ollama_service.py` }, { label: "Timeout", value: "60 seconds", url: `${bot}/app/services/ollama_service.py` },
      { label: "API", value: "Chat and health endpoints", url: `${bot}/app/main.py` },
    ],
  },
  {
    slug: "kings-hostel", title: "Kings Hostel", tagline: "Rooms, students and fees in one system",
    summary: "A hostel management system in three repositories: a Next.js frontend, a FastAPI backend, and an earlier version in React and Vite.",
    status: "WORKING", tier: "SELECTED", categories: ["web-development"], technologies: ["Next.js", "React", "TypeScript", "FastAPI", "Python", "Firebase", "Tailwind CSS", "Vite"],
    sourceUrl: gh("Kings-Hostel-Backend"), sourceNote: "The link opens the backend. The frontend and the first version are listed under evidence.",
    sections: [
      { title: "What it covers", body: "The frontend has screens for students, rooms, allocation, fees, payments, complaints and reports. The backend has separate modules for sign-in, students, rooms, fees and the dashboard." },
      { title: "Architecture", body: "The backend separates routes, services and data access, uses Firebase for storage, and has tests for its main services." },
    ],
    facts: [
      { label: "Backend tests", value: "8 tests for sign-in, dashboard, rooms and students", url: gh("Kings-Hostel-Backend", "/tree/1a46286/tests") },
      { label: "Frontend", value: "Next.js and TypeScript", url: gh("Kings-Hostel-Frontend") }, { label: "First version", value: "React and Vite", url: gh("Kings-Hostel-Software") },
    ],
  },
  {
    slug: "zameen-dost-crm", title: "Zameen Dost CRM", tagline: "A property office's day, in one dashboard",
    summary: "A customer and building management system for a property business, with a Next.js dashboard and an Express and MongoDB backend.",
    status: "WORKING", tier: "SELECTED", categories: ["web-development"], technologies: ["Next.js", "React", "JavaScript", "Express", "MongoDB", "Tailwind CSS"],
    sourceUrl: gh("Zameen-Dost-CRM"), images: [img("zameen-login", "Sign-in screen of the Zameen Dost building management system", 800, 570)],
    sections: [{ title: "What it covers", body: "Modules for buildings, customers, leads, employees, attendance, revenue and reports. People sign in with a role, which controls what they can open." }],
    facts: [{ label: "Backend modules", value: "Buildings, customers, employees, leads, revenue and reports", url: gh("Zameen-Dost-CRM", "/tree/3d01bbd/BackEnd/src/routes") }],
  },
  {
    slug: "ai-agency-website", title: "NEXAPRIVE Agency Website", tagline: "My first brand site, with its own admin dashboard",
    summary: "An earlier website for my independent work, built with React and Vite, with a separate admin dashboard.",
    status: "WORKING", tier: "SELECTED", categories: ["web-development"], technologies: ["React", "JavaScript", "Vite", "Tailwind CSS"],
    liveUrl: "https://ai-agency-website-sand.vercel.app/", sourceNote: "The live site opens on a demo sign-in page. The source is not linked while I tidy the repository.",
    images: [img("agency-login", "Sign-in page of the live agency website")],
  },
  {
    slug: "hostel-management-php", title: "Hostel Management System", tagline: "Beds, fees and records in PHP and MySQL",
    summary: "A web-based hostel system with student records, room and bed allocation, fee management and alumni history.",
    status: "WORKING", tier: "SELECTED", categories: ["web-development"], technologies: [], sourceNote: "The source is not linked while I tidy the repository.",
  },
  {
    slug: "fittrack", title: "FitTrack", tagline: "Income, expenses and what is left",
    summary: "A personal finance tracker for Android. It records income and expenses, keeps a running balance and shows the full history.",
    status: "COMPLETE", tier: "SELECTED", categories: ["android"], technologies: ["Kotlin", "Android SDK", "XML layouts"], sourceUrl: gh("fittrack"),
    sections: [{ title: "How it works", body: "Entries are stored on the phone with SharedPreferences and Gson, so the app needs no account and works offline. It has onboarding, a dashboard, a history screen and settings." }],
    facts: [{ label: "Storage", value: "On the device, with SharedPreferences and Gson", url: gh("fittrack", "/blob/ee176c7/app/src/main/java/com/example/fittrack/MySharedPref.kt") }],
  },
  {
    slug: "apna-darzi", title: "Apna Darzi", tagline: "Find a tailor and talk to them",
    summary: "An Android app that connects customers with tailors. People can browse tailoring shops, compare price and delivery time, and open a chat.",
    status: "WORKING", tier: "SELECTED", categories: ["android"], technologies: ["Kotlin", "Android SDK", "XML layouts", "Firebase", "MVVM"], sourceUrl: gh("Apna-Darzi"),
    sections: [{ title: "How it works", body: "The app listens to Cloud Firestore for shops, chats and profiles. When Firebase is not configured, it switches to local sample data, so the screens still work." }],
    facts: [{ label: "Data source", value: "Firestore, with a local fallback", url: gh("Apna-Darzi", "/blob/8e961f8/BACKEND_SETUP.md") }],
  },
  {
    slug: "machine-learning-scikit-learn", title: "Machine Learning With Scikit-learn", tagline: "Linear regression, from first principles to R\u00B2",
    summary: "Three notebooks that apply linear regression to the California housing and diabetes datasets.",
    status: "COMPLETE", tier: "SELECTED", categories: ["ai-machine-learning", "data-science"], technologies: ["Python", "Scikit-learn", "Pandas", "NumPy", "Matplotlib", "Jupyter"], sourceUrl: gh("Machine-Learning-With-Scikit-Learn"),
    images: [img("housing", "Scatter plot from the notebook comparing actual and predicted house prices", 686, 470), img("diabetes", "Plot from the diabetes notebook", 850, 470)],
    sections: [{ title: "What the scores mean", body: "The housing model explains about 58% of the variation in price, and the diabetes model about 45%. A straight line is a starting point for both, and the scatter plots show where it falls short." }],
    facts: [
      { label: "House prices", value: "R\u00B2 0.576 on a 20% test set", url: gh("Machine-Learning-With-Scikit-Learn", "/blob/06c3539/03_House_Price_Multiple_Linear_Regression.ipynb") },
      { label: "Diabetes", value: "R\u00B2 0.453 on a 20% test set", url: gh("Machine-Learning-With-Scikit-Learn", "/blob/06c3539/Regression/02_Diabetes_Prediction_Linear_Regression.ipynb") },
    ],
  },
  {
    slug: "ecommerce-data-cleaning", title: "E-commerce Sales Data Cleaning", tagline: "Making a mess, then cleaning it properly",
    summary: "A Pandas script that generates a deliberately messy sales dataset, then cleans, analyses and plots it.",
    status: "COMPLETE", tier: "SELECTED", categories: ["data-science"], technologies: ["Python", "Pandas", "NumPy", "Seaborn", "Matplotlib"], sourceUrl: gh("ecom-sales-data-cleaning"),
    sections: [{ title: "How it works", body: "It removes outliers with the interquartile range, fills missing sales with the median and missing profit with the mean, and labels each sale by risk. The data is synthetic, so the results show the method and not a real business." }],
    facts: [{ label: "Pipeline", value: "Cleaning, analysis and density plots in one script", url: gh("ecom-sales-data-cleaning", "/blob/96a969e/.venv/dirty_sales_dataset.py") }],
  },
  {
    slug: "svd-image-compressor", title: "SVD Image Compressor", tagline: "How little of a picture do you need?",
    summary: "A NumPy experiment that breaks a photo into its singular values, then rebuilds it from only the most important ones.",
    status: "COMPLETE", tier: "SELECTED", categories: ["data-science", "ai-machine-learning"], technologies: ["Python", "NumPy", "Matplotlib"], sourceUrl: gh("Image_Compressor"),
    images: [img("svd", "The same portrait rebuilt from 5, 25, 50 and 150 singular values", 1440, 766), img("svd-values", "Plot of singular values, which fall steeply after the first few", 1198, 598)],
    sections: [{ title: "What it shows", body: "With 5 singular values, the picture is a blur. With 25, a person is recognisable while using 11.68% of the space, according to the figure in the repository." }],
    facts: [{ label: "Space used at rank 25", value: "11.68%", url: gh("Image_Compressor", "/blob/da2dfac/comparison.png") }],
  },
  { slug: "student-management-system", title: "Student Management System", tagline: "My first database application", summary: "A Windows desktop app with a login screen that adds, updates, deletes and lists student records.", status: "COURSEWORK", tier: "COLLECTION", categories: ["desktop"], technologies: ["C#", "SQL Server", "SQL"], sourceUrl: gh("Student-Management-System") },
  { slug: "library-management-system", title: "Library Management System", tagline: "Books out, books in", summary: "A Windows desktop app for managing books and students, with separate screens for issuing and returning books.", status: "COURSEWORK", tier: "COLLECTION", categories: ["desktop"], technologies: ["C#", "SQL Server", "SQL"], sourceUrl: gh("Library-Management-System") },
  { slug: "link-shortener", title: "Link Shortener", tagline: "Short links on a single page", summary: "A one-page link shortener. It keeps links in the visitor's own browser, so they work only on that device.", status: "COURSEWORK", tier: "COLLECTION", categories: ["web-development", "desktop"], technologies: ["JavaScript", "HTML & CSS"], sourceUrl: gh("Link-Shortener"), images: [img("link-shortener", "The Short.ly link shortener page")] },
  { slug: "html-css-showcase", title: "HTML & CSS Showcase", tagline: "The building blocks", summary: "A responsive page that demonstrates text, media, navigation and form elements without a framework.", status: "COURSEWORK", tier: "COLLECTION", categories: ["web-development", "desktop"], technologies: ["HTML & CSS"], sourceUrl: gh("HTML-CSS-Assignment"), images: [img("html-css", "The HTML and CSS showcase page")] },
  { slug: "uniassist-ai", title: "UniAssist AI", tagline: "Answers from university documents", summary: "A university FAQ chatbot that retrieves passages from university documents to answer student questions.", status: "ONGOING", tier: "COLLECTION", categories: ["generative-ai"], technologies: [], sourceNote: notPublic },
  { slug: "edupredict-ai", title: "EdupredictAI", tagline: "An early machine learning project", summary: "A machine learning project. The repository exists, but it has no code yet.", status: "ONGOING", tier: "COLLECTION", categories: ["ai-machine-learning"], technologies: [], sourceNote: notPublic },
  { slug: "ai-data-cleaning-pipeline", title: "AI Data Cleaning Pipeline", tagline: "Grading and preprocessing student data", summary: "A data preprocessing and student grading project. The repository exists, but it has no code yet.", status: "ONGOING", tier: "COLLECTION", categories: ["data-science"], technologies: [], sourceNote: notPublic },
  { slug: "cnn-experiments", title: "CNN Experiments", tagline: "ResNet18, ResNet50 and EfficientNet-B0", summary: "Experiments with three image classification networks.", status: "ONGOING", tier: "COLLECTION", categories: ["deep-learning"], technologies: [], sourceNote: notPublic },
  ...([["media-player", "Media Player", "android"], ["speak-easy-kids", "Speak Easy Kids", "android"], ["courierdesk", "CourierDesk", "web-development"], ["aurex-glass", "Aurex Glass", "web-development"]] as const).map(([slug, title, category]): Seed => ({
    slug, title, tagline: category === "android" ? "Android project" : "Web project", summary: `${category === "android" ? "An Android" : "A web"} project from my own archive. I will add details when the source is public.`,
    status: "ONGOING", tier: "COLLECTION", categories: [category], technologies: [], sourceNote: notPublic,
  })),
];

export const notebooks = [
  { title: "Telco customer churn prediction", url: churn, dataset: "IBM Telco Customer Churn, 7,043 records", result: "80.4% accuracy against a 71.6% baseline", summary: "Explores the data, then compares five classifiers on one held-out test set." },
  { title: "House prices with multiple linear regression", url: gh("Machine-Learning-With-Scikit-Learn", "/blob/06c3539/03_House_Price_Multiple_Linear_Regression.ipynb"), dataset: "California housing, 20,640 records", result: "R\u00B2 0.576", summary: "Predicts house prices from eight features and plots predictions against real prices." },
  { title: "Diabetes progression with linear regression", url: gh("Machine-Learning-With-Scikit-Learn", "/blob/06c3539/Regression/02_Diabetes_Prediction_Linear_Regression.ipynb"), dataset: "Scikit-learn diabetes dataset", result: "R\u00B2 0.453", summary: "A first regression model on a small medical dataset." },
].map((n, i) => ({ ...n, platform: "GitHub", order: i * 10, published: true }));

export const websites = [{
  title: "NEXAPRIVE Agency Website", url: "https://ai-agency-website-sand.vercel.app/", sourceUrl: null, technologies: "React, Vite, Tailwind CSS", image: "/work/agency-login.webp",
  summary: "My earlier brand site. It opens on a demo sign-in page, and the page explains how to enter.", order: 10, published: true,
}];

const r = (key: string, title: string, state: "DONE" | "ONGOING" | "PLANNED", body: string) => ({ key, title, state, body });
export const research = [
  r("background", "Background", "ONGOING", "Radiologists read many images, and each one needs a written report. Vision-language models can now draft that report directly from the image, in confident medical language.\n\nConfidence is the difficulty. The model writes a correct sentence and an invented one in the same tone, so a reader cannot tell them apart without going back to the image."),
  r("problem", "Problem statement", "ONGOING", "A generated report can fail in two ways. It can state a finding that the image does not support, which is a hallucination. It can also stay silent about a finding that is there, which is an omission.\n\nWe want to measure both, and to learn whether the model's own uncertainty warns us about them."),
  r("gaps", "Research gaps", "ONGOING", "One overall score hides which conditions a model gets wrong.\n\nRemoving uncertain sentences does not prove that the remaining ones are correct.\n\nHallucination and omission pull in opposite directions, so they need separate measurements. A report that says nothing never hallucinates."),
  r("baseline", "Baseline approach", "ONGOING", "The baseline we compare with is filtering by uncertainty: score each sentence, drop those above a threshold, and keep the rest. The open question is what that costs in findings that should have stayed."),
  r("methodology", "Proposed methodology", "ONGOING", "Generate a report, split it into sentences, estimate the uncertainty of each one, and compare each clinical statement with a reference. Then count errors for each condition separately, instead of averaging them away."),
  r("radtrust-bench", "RadTrust and RadTrust-Bench", "PLANNED", "RadTrust is the name of the project. RadTrust-Bench is the benchmark direction: a repeatable way to compare models on hallucination, omission and the usefulness of their uncertainty, condition by condition."),
  r("radtrust-filter", "RadTrust Filter", "PLANNED", "The filter would decide which sentences to keep, flag or remove. It will be judged on both sides: how many invented findings it catches, and how many true findings it loses."),
  r("models", "Model benchmarking", "PLANNED", "Several vision-language models will be compared under the same conditions. I will name them here when the team publishes its selection."),
  r("datasets", "Datasets", "PLANNED", "The study needs chest X-rays paired with reports. I will name the datasets here when the team publishes its selection."),
  r("metrics", "Evaluation metrics", "ONGOING", "We are building on published measures. RadGraph F1 compares the clinical entities and relations in two reports, and GREEN uses a language model to find and explain clinical errors. Neither replaces separate hallucination and omission rates for each condition."),
  r("results", "Experimental results", "PLANNED", "There are no public results yet. Numbers will appear here only when the experiments behind them can be shared."),
  r("limitations", "Limitations", "ONGOING", "This is student research. It is not a medical device, it has not been clinically validated, and it must not be used to make decisions about patients. Reference reports are also imperfect, because they record what one radiologist chose to mention."),
  r("future", "Future work", "PLANNED", "Release the evaluation code, publish results for each condition, and test whether the findings hold on images from a different hospital."),
].map((s, i) => ({ ...s, order: i * 10, published: true }));

export const settings = {
  heroIntro: "I'm Muhammad Umar, an AI Engineer and independent developer passionate about building intelligent systems, exploring emerging technologies, and transforming ideas into practical digital solutions.",
  aboutBody: "I'm a software engineering student at the University of Lahore, Sargodha Campus. I started with Android apps, because I liked holding something I had made.\n\nThose apps needed data, so I learned backends. The data raised questions, so I learned to analyse it. That led me to machine learning, and then to the question behind my final-year research: how do you know when a model is making something up?\n\nNEXAPRIVE is the name I work under. It is one person, not a company. Everything on this site is something I built or helped to build, and each project says plainly what works and what does not.",
  lookingFor: "",
  kaggleUrl: "",
};
