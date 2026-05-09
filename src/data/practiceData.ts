export const readAloudSentences = [
  { id: 1, text: "The morning sunlight filtered through the curtains, casting golden patterns across the wooden floor.", difficulty: 'beginner' },
  { id: 2, text: "Communication skills are essential for building strong professional relationships in the workplace.", difficulty: 'beginner' },
  { id: 3, text: "The local library has recently expanded its collection of digital resources for community members.", difficulty: 'beginner' },
  { id: 4, text: "Environmental sustainability requires collective effort from individuals, corporations, and governments alike.", difficulty: 'intermediate' },
  { id: 5, text: "The conference addressed critical challenges in renewable energy adoption across developing nations.", difficulty: 'intermediate' },
  { id: 6, text: "Technological innovations have dramatically transformed the way we interact with information in the digital age.", difficulty: 'intermediate' },
  { id: 7, text: "Contemporary research suggests that multilingual individuals demonstrate enhanced cognitive flexibility and problem-solving capabilities.", difficulty: 'advanced' },
  { id: 8, text: "The unprecedented acceleration of artificial intelligence development has prompted widespread discourse on ethical frameworks and governance.", difficulty: 'advanced' },
  { id: 9, text: "Microeconomic theories postulate that consumer behavior is fundamentally driven by the intersection of marginal utility and budget constraints.", difficulty: 'advanced' },
  { id: 10, text: "Good morning! How may I assist you with your account today?", difficulty: 'beginner' },
  { id: 11, text: "Our team is dedicated to providing exceptional customer service and resolving your concerns promptly.", difficulty: 'intermediate' },
  { id: 12, text: "Please allow me to review your account details so I can provide you with the most accurate information available.", difficulty: 'advanced' },
];

export const repeatSentences = [
  { id: 1, text: "I would like a glass of water please.", difficulty: 'beginner' },
  { id: 2, text: "The weather is really nice today.", difficulty: 'beginner' },
  { id: 3, text: "Can you tell me where the nearest bus stop is?", difficulty: 'beginner' },
  { id: 4, text: "The marketing team presented their quarterly results to the board of directors.", difficulty: 'intermediate' },
  { id: 5, text: "She has been working on this research project for the past three years.", difficulty: 'intermediate' },
  { id: 6, text: "International cooperation is essential for addressing global climate change challenges.", difficulty: 'intermediate' },
  { id: 7, text: "The sophisticated algorithm processes millions of data points to generate predictive analytics.", difficulty: 'advanced' },
  { id: 8, text: "Despite the economic downturn, the company managed to maintain its competitive advantage through strategic innovation.", difficulty: 'advanced' },
];

export const shortQuestions = [
  { id: 1, question: "How many days are there in a week?", expectedAnswer: "seven", difficulty: 'beginner' },
  { id: 2, question: "What color is the sky on a clear day?", expectedAnswer: "blue", difficulty: 'beginner' },
  { id: 3, question: "What do you usually eat for breakfast?", expectedAnswer: "", difficulty: 'beginner' },
  { id: 4, question: "What is the capital of your country?", expectedAnswer: "", difficulty: 'beginner' },
  { id: 5, question: "How do you get to work or school every day?", expectedAnswer: "", difficulty: 'intermediate' },
  { id: 6, question: "What is your favorite season and why?", expectedAnswer: "", difficulty: 'intermediate' },
  { id: 7, question: "Can you describe what you did last weekend?", expectedAnswer: "", difficulty: 'intermediate' },
  { id: 8, question: "What are the advantages of learning a new language?", expectedAnswer: "", difficulty: 'advanced' },
  { id: 9, question: "How has technology changed the way people communicate?", expectedAnswer: "", difficulty: 'advanced' },
  { id: 10, question: "What qualities make a good leader in your opinion?", expectedAnswer: "", difficulty: 'advanced' },
];

export const sentenceRearrangement = [
  { id: 1, words: ["I", "drink", "tea", "every", "morning"], correct: "I drink tea every morning", difficulty: 'beginner' },
  { id: 2, words: ["She", "goes", "to", "the", "office", "by", "bus"], correct: "She goes to the office by bus", difficulty: 'beginner' },
  { id: 3, words: ["The", "children", "are", "playing", "in", "the", "garden"], correct: "The children are playing in the garden", difficulty: 'beginner' },
  { id: 4, words: ["We", "have", "been", "waiting", "for", "the", "results", "since", "yesterday"], correct: "We have been waiting for the results since yesterday", difficulty: 'intermediate' },
  { id: 5, words: ["The", "manager", "will", "conduct", "interviews", "next", "Monday", "afternoon"], correct: "The manager will conduct interviews next Monday afternoon", difficulty: 'intermediate' },
  { id: 6, words: ["Although", "the", "project", "was", "challenging", "the", "team", "completed", "it", "on", "time"], correct: "Although the project was challenging the team completed it on time", difficulty: 'advanced' },
];

export const stories = [
  {
    id: 1,
    title: "The Helpful Neighbor",
    text: "Maria lived in a small apartment building. One rainy evening, she noticed her elderly neighbor, Mr. Chen, struggling to carry his groceries up the stairs. Maria quickly offered to help. Together, they carried all the bags to his door. Mr. Chen smiled and thanked her warmly. From that day on, they became good friends. Every Sunday, Mr. Chen would share his homemade soup with Maria, and she would help him with his garden.",
    difficulty: 'beginner',
    keyPoints: ['Maria helped neighbor', 'carrying groceries', 'rainy evening', 'became friends', 'shared soup', 'helped with garden']
  },
  {
    id: 2,
    title: "The Job Interview",
    text: "Sarah had been preparing for her dream job interview at a technology company for two weeks. She practiced her answers, researched the company thoroughly, and chose her best professional outfit. On the morning of the interview, her car wouldn't start. Instead of panicking, she quickly called a taxi and arrived just five minutes early. Her calm demeanor and thorough preparation impressed the interviewers, and she received an offer letter the following week.",
    difficulty: 'intermediate',
    keyPoints: ['prepared for two weeks', 'technology company', 'car problem', 'took taxi', 'stayed calm', 'got the job']
  },
  {
    id: 3,
    title: "The Innovation Conference",
    text: "Dr. Patel presented her groundbreaking research on sustainable energy solutions at the annual Innovation Conference in Geneva. Her team had spent three years developing a new solar panel technology that was forty percent more efficient than existing models. The audience of five hundred scientists and investors listened intently as she explained the potential impact on developing nations. After her presentation, she received funding commitments from three major investment firms, totaling twenty million dollars. This breakthrough was expected to bring affordable clean energy to millions of people worldwide.",
    difficulty: 'advanced',
    keyPoints: ['Dr. Patel', 'sustainable energy', 'Geneva conference', 'solar panel technology', '40% more efficient', 'three years research', 'funding received', 'clean energy for developing nations']
  },
];

export const openQuestions = [
  { id: 1, question: "Describe your hometown. What makes it special?", difficulty: 'beginner', minDuration: 30 },
  { id: 2, question: "Talk about your favorite movie or TV show. Why do you like it?", difficulty: 'beginner', minDuration: 30 },
  { id: 3, question: "Describe your dream job. What would you do every day?", difficulty: 'beginner', minDuration: 30 },
  { id: 4, question: "What are the biggest challenges young people face today? How can they overcome them?", difficulty: 'intermediate', minDuration: 45 },
  { id: 5, question: "Describe a time when you had to solve a difficult problem. What did you do?", difficulty: 'intermediate', minDuration: 45 },
  { id: 6, question: "Do you think artificial intelligence will replace human workers? Explain your view.", difficulty: 'advanced', minDuration: 60 },
  { id: 7, question: "What changes would you make to your country's education system and why?", difficulty: 'advanced', minDuration: 60 },
];

export const imageDescriptions = [
  { id: 1, imageUrl: '🏙️', title: 'City Skyline', hints: ['buildings', 'sky', 'urban', 'architecture', 'tall'], difficulty: 'beginner' },
  { id: 2, imageUrl: '🌅', title: 'Sunset Beach', hints: ['sunset', 'ocean', 'sand', 'waves', 'peaceful'], difficulty: 'beginner' },
  { id: 3, imageUrl: '👨‍💼', title: 'Business Meeting', hints: ['office', 'people', 'discussion', 'professional', 'table'], difficulty: 'intermediate' },
  { id: 4, imageUrl: '🏪', title: 'Market Scene', hints: ['vendors', 'products', 'customers', 'colorful', 'busy'], difficulty: 'intermediate' },
  { id: 5, imageUrl: '🔬', title: 'Science Lab', hints: ['equipment', 'research', 'experiment', 'technology', 'discovery'], difficulty: 'advanced' },
];

export const interviewQuestions: Record<string, string[]> = {
  beginner: [
    "Tell me about yourself.",
    "What are your hobbies and interests?",
    "Why do you want to work with us?",
    "What is your greatest strength?",
    "Where do you see yourself in five years?",
    "Tell me about your educational background.",
    "How do you handle stress at work?",
    "What motivates you to do your best?",
  ],
  intermediate: [
    "Describe a challenging situation you faced at work and how you handled it.",
    "How do you prioritize tasks when you have multiple deadlines?",
    "Tell me about a time when you worked effectively in a team.",
    "What is your approach to learning new skills?",
    "How would your previous colleagues describe you?",
    "Describe a project you are most proud of.",
    "How do you handle constructive criticism?",
    "What makes you the ideal candidate for this position?",
  ],
  advanced: [
    "How would you handle a situation where you disagree with your manager's decision?",
    "Describe a time when you had to lead a team through a significant change.",
    "What strategies would you implement to improve team productivity?",
    "How do you stay current with industry trends and developments?",
    "Tell me about a time when you had to make a difficult decision with limited information.",
    "How would you handle an underperforming team member?",
    "Describe your experience with cross-functional collaboration.",
    "What is your approach to mentoring junior team members?",
  ],
  'call-center': [
    "How would you handle an angry customer who wants to speak to a manager?",
    "Describe how you would explain a billing discrepancy to a confused customer.",
    "What would you do if a customer's issue falls outside your area of expertise?",
    "How do you maintain a positive attitude during long shifts?",
    "Describe your approach to upselling or cross-selling products.",
    "How would you handle multiple calls waiting in queue?",
  ],
  'customer-support': [
    "How would you assist a customer who is experiencing a technical issue with our product?",
    "Describe your approach to documenting customer interactions.",
    "How would you handle a situation where the customer speaks limited English?",
    "What steps would you take to resolve a complex complaint?",
    "How do you ensure customer satisfaction after resolving an issue?",
    "Describe how you would train a new team member on customer handling.",
  ],
};
