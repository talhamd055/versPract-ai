/**
 * Dynamic Question Generation System for VersPract AI
 * Provides rotating, non-repeating content with difficulty levels
 */

// ============== QUESTION STORAGE ==============

interface QuestionUsage {
  questionId: string;
  lastUsed: string;
  timesUsed: number;
}

const STORAGE_KEY = 'verspract_question_usage';
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

function getUsageData(): QuestionUsage[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveUsageData(data: QuestionUsage[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {}
}

function markQuestionUsed(questionId: string) {
  const usage = getUsageData();
  const existing = usage.find(u => u.questionId === questionId);
  if (existing) {
    existing.lastUsed = new Date().toISOString();
    existing.timesUsed++;
  } else {
    usage.push({ questionId, lastUsed: new Date().toISOString(), timesUsed: 1 });
  }
  saveUsageData(usage);
}

function getQuestionPriority(questionId: string): number {
  const usage = getUsageData();
  const record = usage.find(u => u.questionId === questionId);
  if (!record) return 100; // New questions get high priority
  
  const daysSinceUse = (Date.now() - new Date(record.lastUsed).getTime()) / (24 * 60 * 60 * 1000);
  const recencyBonus = Math.min(daysSinceUse * 10, 50);
  const usagePenalty = Math.min(record.timesUsed * 5, 30);
  
  return 50 + recencyBonus - usagePenalty;
}

// ============== QUESTION BANKS ==============

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export interface Question {
  id: string;
  text: string;
  difficulty: Difficulty;
  category?: string;
  hints?: string[];
  expectedAnswer?: string;
}

export interface StoryQuestion extends Question {
  title: string;
  keyPoints: string[];
}

export interface EssayTopic extends Question {
  minWords: number;
  maxWords?: number;
}

// ===== READ ALOUD SENTENCES =====
const readAloudBank: Question[] = [
  // Beginner
  { id: 'ra-b-1', text: 'The morning sunlight filtered through the curtains, casting golden patterns across the wooden floor.', difficulty: 'beginner', category: 'description' },
  { id: 'ra-b-2', text: 'Please remember to bring your identification documents to the meeting tomorrow morning.', difficulty: 'beginner', category: 'instruction' },
  { id: 'ra-b-3', text: 'The local library has recently expanded its collection of books and digital resources.', difficulty: 'beginner', category: 'information' },
  { id: 'ra-b-4', text: 'Good afternoon! How may I assist you with your account today?', difficulty: 'beginner', category: 'customer-service' },
  { id: 'ra-b-5', text: 'The train to Central Station departs from platform three at half past nine.', difficulty: 'beginner', category: 'announcement' },
  { id: 'ra-b-6', text: 'She enjoys reading books and learning new skills in her free time.', difficulty: 'beginner', category: 'personal' },
  { id: 'ra-b-7', text: 'The weather forecast predicts clear skies and mild temperatures this weekend.', difficulty: 'beginner', category: 'weather' },
  { id: 'ra-b-8', text: 'All employees must complete the safety training before starting their new projects.', difficulty: 'beginner', category: 'workplace' },
  { id: 'ra-b-9', text: 'The restaurant offers a variety of vegetarian and gluten-free options on its menu.', difficulty: 'beginner', category: 'food' },
  { id: 'ra-b-10', text: 'Thank you for your patience while we process your application form.', difficulty: 'beginner', category: 'customer-service' },
  { id: 'ra-b-11', text: 'The children played happily in the park until the sun began to set.', difficulty: 'beginner', category: 'description' },
  { id: 'ra-b-12', text: 'Please ensure that all windows and doors are securely locked before leaving.', difficulty: 'beginner', category: 'instruction' },
  
  // Intermediate
  { id: 'ra-i-1', text: 'Communication skills are essential for building strong professional relationships in the modern workplace.', difficulty: 'intermediate', category: 'business' },
  { id: 'ra-i-2', text: 'The conference addressed critical challenges in renewable energy adoption across developing nations.', difficulty: 'intermediate', category: 'academic' },
  { id: 'ra-i-3', text: 'Environmental sustainability requires collective effort from individuals, corporations, and governments alike.', difficulty: 'intermediate', category: 'environment' },
  { id: 'ra-i-4', text: 'Our team is dedicated to providing exceptional customer service and resolving concerns promptly.', difficulty: 'intermediate', category: 'customer-service' },
  { id: 'ra-i-5', text: 'The marketing department presented their quarterly results to the board of directors yesterday.', difficulty: 'intermediate', category: 'business' },
  { id: 'ra-i-6', text: 'Technological innovations have dramatically transformed the way we interact with information.', difficulty: 'intermediate', category: 'technology' },
  { id: 'ra-i-7', text: 'The research team discovered significant correlations between sleep quality and cognitive performance.', difficulty: 'intermediate', category: 'academic' },
  { id: 'ra-i-8', text: 'International cooperation is essential for addressing global climate change challenges effectively.', difficulty: 'intermediate', category: 'environment' },
  { id: 'ra-i-9', text: 'The company has implemented new policies to enhance workplace diversity and inclusion.', difficulty: 'intermediate', category: 'workplace' },
  { id: 'ra-i-10', text: 'Please allow me to review your account details so I can provide accurate information.', difficulty: 'intermediate', category: 'customer-service' },
  { id: 'ra-i-11', text: 'The educational system must adapt to prepare students for rapidly changing job markets.', difficulty: 'intermediate', category: 'education' },
  { id: 'ra-i-12', text: 'Regular exercise and a balanced diet contribute significantly to long-term health outcomes.', difficulty: 'intermediate', category: 'health' },
  
  // Advanced
  { id: 'ra-a-1', text: 'Contemporary research suggests that multilingual individuals demonstrate enhanced cognitive flexibility and problem-solving capabilities.', difficulty: 'advanced', category: 'academic' },
  { id: 'ra-a-2', text: 'The unprecedented acceleration of artificial intelligence development has prompted widespread discourse on ethical frameworks and governance.', difficulty: 'advanced', category: 'technology' },
  { id: 'ra-a-3', text: 'Microeconomic theories postulate that consumer behavior is fundamentally driven by the intersection of marginal utility and budget constraints.', difficulty: 'advanced', category: 'economics' },
  { id: 'ra-a-4', text: 'The paradigm shift in digital transformation has necessitated a fundamental reevaluation of traditional business models and strategies.', difficulty: 'advanced', category: 'business' },
  { id: 'ra-a-5', text: 'Implementation of the proposed strategy requires comprehensive stakeholder alignment and meticulous resource allocation.', difficulty: 'advanced', category: 'business' },
  { id: 'ra-a-6', text: 'The intersection of biotechnology and pharmaceutical research presents unprecedented opportunities for therapeutic innovation.', difficulty: 'advanced', category: 'science' },
  { id: 'ra-a-7', text: 'Effective leadership in the twenty-first century requires emotional intelligence and the ability to foster collaborative environments.', difficulty: 'advanced', category: 'leadership' },
  { id: 'ra-a-8', text: 'The socioeconomic implications of automation necessitate proactive policy interventions to mitigate potential workforce disruptions.', difficulty: 'advanced', category: 'economics' },
];

// ===== REPEAT SENTENCES =====
const repeatSentenceBank: Question[] = [
  // Beginner
  { id: 'rs-b-1', text: 'I would like a glass of water please.', difficulty: 'beginner' },
  { id: 'rs-b-2', text: 'The weather is really nice today.', difficulty: 'beginner' },
  { id: 'rs-b-3', text: 'Can you tell me where the bus stop is?', difficulty: 'beginner' },
  { id: 'rs-b-4', text: 'I need to finish this work by tomorrow.', difficulty: 'beginner' },
  { id: 'rs-b-5', text: 'She works at a hospital near the city center.', difficulty: 'beginner' },
  { id: 'rs-b-6', text: 'The meeting starts at ten o\'clock sharp.', difficulty: 'beginner' },
  { id: 'rs-b-7', text: 'Please send me the report when you finish.', difficulty: 'beginner' },
  { id: 'rs-b-8', text: 'I enjoy reading books in my spare time.', difficulty: 'beginner' },
  
  // Intermediate
  { id: 'rs-i-1', text: 'The marketing team presented their quarterly results to the board of directors.', difficulty: 'intermediate' },
  { id: 'rs-i-2', text: 'She has been working on this research project for the past three years.', difficulty: 'intermediate' },
  { id: 'rs-i-3', text: 'The conference will address challenges in sustainable development practices.', difficulty: 'intermediate' },
  { id: 'rs-i-4', text: 'Please ensure all documents are submitted before the deadline next Friday.', difficulty: 'intermediate' },
  { id: 'rs-i-5', text: 'The company has expanded its operations to fifteen new international markets.', difficulty: 'intermediate' },
  { id: 'rs-i-6', text: 'Our team successfully completed the project ahead of schedule and under budget.', difficulty: 'intermediate' },
  
  // Advanced
  { id: 'rs-a-1', text: 'The sophisticated algorithm processes millions of data points to generate predictive analytics in real time.', difficulty: 'advanced' },
  { id: 'rs-a-2', text: 'Despite the economic downturn, the company managed to maintain its competitive advantage through strategic innovation.', difficulty: 'advanced' },
  { id: 'rs-a-3', text: 'The implementation of comprehensive sustainability measures has significantly reduced our environmental footprint.', difficulty: 'advanced' },
  { id: 'rs-a-4', text: 'Preliminary findings indicate a statistically significant correlation between the variables under investigation.', difficulty: 'advanced' },
];

// ===== SHORT QUESTIONS =====
const shortQuestionBank: Question[] = [
  // Beginner - factual
  { id: 'sq-b-1', text: 'How many days are there in a week?', difficulty: 'beginner', expectedAnswer: 'seven', category: 'factual' },
  { id: 'sq-b-2', text: 'What color is the sky on a clear day?', difficulty: 'beginner', expectedAnswer: 'blue', category: 'factual' },
  { id: 'sq-b-3', text: 'How many months are there in a year?', difficulty: 'beginner', expectedAnswer: 'twelve', category: 'factual' },
  { id: 'sq-b-4', text: 'What is the opposite of hot?', difficulty: 'beginner', expectedAnswer: 'cold', category: 'factual' },
  { id: 'sq-b-5', text: 'What do you use to write on paper?', difficulty: 'beginner', category: 'factual' },
  { id: 'sq-b-6', text: 'What do you usually eat for breakfast?', difficulty: 'beginner', category: 'personal' },
  { id: 'sq-b-7', text: 'What is your favorite color?', difficulty: 'beginner', category: 'personal' },
  { id: 'sq-b-8', text: 'Where do you live?', difficulty: 'beginner', category: 'personal' },
  
  // Intermediate
  { id: 'sq-i-1', text: 'How do you usually spend your weekends?', difficulty: 'intermediate', category: 'personal' },
  { id: 'sq-i-2', text: 'What is your favorite season and why?', difficulty: 'intermediate', category: 'opinion' },
  { id: 'sq-i-3', text: 'Can you describe what you did yesterday?', difficulty: 'intermediate', category: 'narration' },
  { id: 'sq-i-4', text: 'What are the benefits of regular exercise?', difficulty: 'intermediate', category: 'opinion' },
  { id: 'sq-i-5', text: 'How has technology changed communication?', difficulty: 'intermediate', category: 'analysis' },
  { id: 'sq-i-6', text: 'What skills are important for your job?', difficulty: 'intermediate', category: 'professional' },
  
  // Advanced
  { id: 'sq-a-1', text: 'What are the advantages of learning multiple languages?', difficulty: 'advanced', category: 'analysis' },
  { id: 'sq-a-2', text: 'How can businesses reduce their environmental impact?', difficulty: 'advanced', category: 'analysis' },
  { id: 'sq-a-3', text: 'What qualities make an effective leader in modern organizations?', difficulty: 'advanced', category: 'opinion' },
  { id: 'sq-a-4', text: 'How do you think artificial intelligence will change the workplace?', difficulty: 'advanced', category: 'analysis' },
];

// ===== SENTENCE ARRANGEMENT =====
const sentenceArrangementBank: Question[] = [
  // Beginner
  { id: 'sa-b-1', text: 'I drink tea every morning', difficulty: 'beginner', hints: ['I', 'drink', 'tea', 'every', 'morning'] },
  { id: 'sa-b-2', text: 'She goes to the office by bus', difficulty: 'beginner', hints: ['She', 'goes', 'to', 'the', 'office', 'by', 'bus'] },
  { id: 'sa-b-3', text: 'The children are playing in the garden', difficulty: 'beginner', hints: ['The', 'children', 'are', 'playing', 'in', 'the', 'garden'] },
  { id: 'sa-b-4', text: 'He reads the newspaper every day', difficulty: 'beginner', hints: ['He', 'reads', 'the', 'newspaper', 'every', 'day'] },
  { id: 'sa-b-5', text: 'We are going to the market', difficulty: 'beginner', hints: ['We', 'are', 'going', 'to', 'the', 'market'] },
  { id: 'sa-b-6', text: 'My friend lives in a big city', difficulty: 'beginner', hints: ['My', 'friend', 'lives', 'in', 'a', 'big', 'city'] },
  
  // Intermediate
  { id: 'sa-i-1', text: 'We have been waiting for the results since yesterday', difficulty: 'intermediate', hints: ['We', 'have', 'been', 'waiting', 'for', 'the', 'results', 'since', 'yesterday'] },
  { id: 'sa-i-2', text: 'The manager will conduct interviews next Monday afternoon', difficulty: 'intermediate', hints: ['The', 'manager', 'will', 'conduct', 'interviews', 'next', 'Monday', 'afternoon'] },
  { id: 'sa-i-3', text: 'Please submit the completed form before the deadline', difficulty: 'intermediate', hints: ['Please', 'submit', 'the', 'completed', 'form', 'before', 'the', 'deadline'] },
  { id: 'sa-i-4', text: 'The company has announced new policies for employees', difficulty: 'intermediate', hints: ['The', 'company', 'has', 'announced', 'new', 'policies', 'for', 'employees'] },
  
  // Advanced
  { id: 'sa-a-1', text: 'Although the project was challenging the team completed it successfully', difficulty: 'advanced', hints: ['Although', 'the', 'project', 'was', 'challenging', 'the', 'team', 'completed', 'it', 'successfully'] },
  { id: 'sa-a-2', text: 'The research findings have significant implications for future development', difficulty: 'advanced', hints: ['The', 'research', 'findings', 'have', 'significant', 'implications', 'for', 'future', 'development'] },
];

// ===== STORIES FOR RETELLING =====
const storyBank: StoryQuestion[] = [
  {
    id: 'st-b-1',
    text: 'Maria lived in a small apartment building. One rainy evening, she noticed her elderly neighbor, Mr. Chen, struggling to carry his groceries up the stairs. Maria quickly offered to help. Together, they carried all the bags to his door. Mr. Chen smiled and thanked her warmly. From that day on, they became good friends.',
    title: 'The Helpful Neighbor',
    difficulty: 'beginner',
    keyPoints: ['Maria', 'neighbor', 'Mr. Chen', 'groceries', 'stairs', 'helped', 'friends'],
  },
  {
    id: 'st-b-2',
    text: 'Tom wanted to learn how to bake. He watched online videos and read recipes carefully. His first cake was a disaster - it was burnt and flat. But Tom did not give up. He practiced every weekend. After three months, his cakes became delicious. Now his friends always ask him to bake for their parties.',
    title: 'Learning to Bake',
    difficulty: 'beginner',
    keyPoints: ['Tom', 'bake', 'videos', 'recipes', 'first cake', 'disaster', 'practiced', 'three months', 'delicious'],
  },
  {
    id: 'st-i-1',
    text: 'Sarah had been preparing for her dream job interview at a technology company for two weeks. She practiced her answers, researched the company thoroughly, and chose her best professional outfit. On the morning of the interview, her car would not start. Instead of panicking, she quickly called a taxi and arrived just five minutes early. Her calm demeanor and thorough preparation impressed the interviewers, and she received an offer letter the following week.',
    title: 'The Job Interview',
    difficulty: 'intermediate',
    keyPoints: ['Sarah', 'dream job', 'technology company', 'two weeks', 'prepared', 'car problem', 'taxi', 'calm', 'offer letter'],
  },
  {
    id: 'st-i-2',
    text: 'The small town of Riverdale was facing a water shortage. The local council called for a meeting to discuss solutions. Young engineer Maya proposed building a rainwater collection system. Many people were skeptical at first, but Maya presented detailed plans and cost estimates. The council approved her project. Six months later, the system was operational and the town had enough water for the dry season.',
    title: 'The Water Solution',
    difficulty: 'intermediate',
    keyPoints: ['Riverdale', 'water shortage', 'meeting', 'Maya', 'engineer', 'rainwater collection', 'skeptical', 'approved', 'six months', 'operational'],
  },
  {
    id: 'st-a-1',
    text: 'Dr. Patel presented her groundbreaking research on sustainable energy solutions at the annual Innovation Conference in Geneva. Her team had spent three years developing a new solar panel technology that was forty percent more efficient than existing models. The audience of five hundred scientists and investors listened intently as she explained the potential impact on developing nations. After her presentation, she received funding commitments from three major investment firms, totaling twenty million dollars.',
    title: 'The Innovation Conference',
    difficulty: 'advanced',
    keyPoints: ['Dr. Patel', 'sustainable energy', 'Geneva', 'solar panel', 'forty percent', 'three years', 'five hundred', 'developing nations', 'funding', 'twenty million'],
  },
];

// ===== OPEN SPEAKING QUESTIONS =====
const openQuestionBank: Question[] = [
  // Beginner
  { id: 'oq-b-1', text: 'Describe your hometown. What makes it special?', difficulty: 'beginner', hints: ['location', 'people', 'places', 'memories'] },
  { id: 'oq-b-2', text: 'Talk about your favorite movie or TV show. Why do you like it?', difficulty: 'beginner', hints: ['genre', 'plot', 'characters', 'emotions'] },
  { id: 'oq-b-3', text: 'Describe your daily routine. What do you do each day?', difficulty: 'beginner', hints: ['morning', 'work', 'evening', 'activities'] },
  { id: 'oq-b-4', text: 'Tell me about your best friend. How did you meet?', difficulty: 'beginner', hints: ['personality', 'meeting', 'activities', 'friendship'] },
  
  // Intermediate
  { id: 'oq-i-1', text: 'What are the biggest challenges young people face today? How can they overcome them?', difficulty: 'intermediate', hints: ['education', 'employment', 'technology', 'solutions'] },
  { id: 'oq-i-2', text: 'Describe a time when you had to solve a difficult problem. What did you do?', difficulty: 'intermediate', hints: ['situation', 'challenges', 'actions', 'result'] },
  { id: 'oq-i-3', text: 'How has technology changed the way people communicate?', difficulty: 'intermediate', hints: ['social media', 'convenience', 'drawbacks', 'relationships'] },
  { id: 'oq-i-4', text: 'What qualities make a good team member in the workplace?', difficulty: 'intermediate', hints: ['communication', 'reliability', 'flexibility', 'examples'] },
  
  // Advanced
  { id: 'oq-a-1', text: 'Do you think artificial intelligence will replace human workers? Explain your view.', difficulty: 'advanced', hints: ['automation', 'job types', 'adaptation', 'balance'] },
  { id: 'oq-a-2', text: 'What changes would you make to your country\'s education system and why?', difficulty: 'advanced', hints: ['current issues', 'proposed changes', 'benefits', 'implementation'] },
  { id: 'oq-a-3', text: 'How can businesses balance profit with environmental responsibility?', difficulty: 'advanced', hints: ['sustainability', 'regulations', 'consumer demand', 'long-term thinking'] },
];

// ===== TYPING PASSAGES =====
const typingPassageBank: Question[] = [
  // Beginner
  { id: 'tp-b-1', text: 'The quick brown fox jumps over the lazy dog. This sentence contains every letter of the alphabet.', difficulty: 'beginner' },
  { id: 'tp-b-2', text: 'Practice makes perfect. The more you practice typing, the faster and more accurate you will become.', difficulty: 'beginner' },
  { id: 'tp-b-3', text: 'Good morning! I hope you are having a wonderful day. The weather is beautiful today.', difficulty: 'beginner' },
  { id: 'tp-b-4', text: 'Please remember to save your work before closing the computer. It only takes a few seconds.', difficulty: 'beginner' },
  { id: 'tp-b-5', text: 'The library is open from nine in the morning until eight in the evening on weekdays.', difficulty: 'beginner' },
  
  // Intermediate
  { id: 'tp-i-1', text: 'Effective communication is essential in the modern workplace. It helps build strong relationships and ensures that projects are completed successfully. Always strive to be clear and concise.', difficulty: 'intermediate' },
  { id: 'tp-i-2', text: 'Technology has transformed the way we live and work. From smartphones to artificial intelligence, these innovations continue to shape our daily experiences and future possibilities.', difficulty: 'intermediate' },
  { id: 'tp-i-3', text: 'The meeting has been rescheduled to next Monday at ten o\'clock. Please confirm your availability and prepare the quarterly report for discussion.', difficulty: 'intermediate' },
  { id: 'tp-i-4', text: 'Customer satisfaction is our top priority. We are committed to providing excellent service and resolving any issues promptly. Your feedback helps us improve continuously.', difficulty: 'intermediate' },
  
  // Advanced
  { id: 'tp-a-1', text: 'In accordance with our strategic objectives for the fiscal year, we are implementing comprehensive measures to enhance operational efficiency while maintaining our commitment to sustainable business practices and stakeholder value creation.', difficulty: 'advanced' },
  { id: 'tp-a-2', text: 'The paradigm shift in digital transformation has necessitated a fundamental reevaluation of traditional business models. Organizations must embrace innovation and agility to remain competitive in an increasingly dynamic marketplace.', difficulty: 'advanced' },
  { id: 'tp-a-3', text: 'Pursuant to our discussion regarding the proposed merger strategy, I am writing to provide a detailed analysis of the potential synergies, risk factors, and integration challenges that warrant careful consideration.', difficulty: 'advanced' },
];

// ===== DICTATION SENTENCES =====
const dictationBank: Question[] = [
  // Beginner
  { id: 'dc-b-1', text: 'Please submit your report by Friday afternoon.', difficulty: 'beginner' },
  { id: 'dc-b-2', text: 'The conference will be held in the main auditorium.', difficulty: 'beginner' },
  { id: 'dc-b-3', text: 'I would like to schedule a meeting for next week.', difficulty: 'beginner' },
  { id: 'dc-b-4', text: 'Thank you for your help with this project.', difficulty: 'beginner' },
  { id: 'dc-b-5', text: 'The office closes at six o\'clock today.', difficulty: 'beginner' },
  
  // Intermediate
  { id: 'dc-i-1', text: 'The quarterly sales figures exceeded our expectations significantly.', difficulty: 'intermediate' },
  { id: 'dc-i-2', text: 'We appreciate your continued support and valuable feedback.', difficulty: 'intermediate' },
  { id: 'dc-i-3', text: 'The project timeline has been adjusted to accommodate new requirements.', difficulty: 'intermediate' },
  { id: 'dc-i-4', text: 'All team members should complete the training by end of month.', difficulty: 'intermediate' },
  
  // Advanced
  { id: 'dc-a-1', text: 'Implementation of the proposed strategy requires comprehensive stakeholder alignment.', difficulty: 'advanced' },
  { id: 'dc-a-2', text: 'The committee has unanimously approved the budget allocation for the fiscal year.', difficulty: 'advanced' },
  { id: 'dc-a-3', text: 'Preliminary findings indicate significant improvements in operational efficiency metrics.', difficulty: 'advanced' },
];

// ===== FILL IN THE BLANKS =====
export interface FillBlankQuestion extends Question {
  answer: string;
  options: string[];
  explanation: string;
  type: 'grammar' | 'vocabulary' | 'tense' | 'preposition';
}

const fillBlankBank: FillBlankQuestion[] = [
  // Grammar
  { id: 'fb-g-1', text: 'She ___ (go/goes/going) to the office every day.', answer: 'goes', options: ['go', 'goes', 'going'], explanation: 'Third person singular requires "goes" in simple present.', difficulty: 'beginner', type: 'grammar' },
  { id: 'fb-g-2', text: 'They ___ (have/has/having) completed the project.', answer: 'have', options: ['have', 'has', 'having'], explanation: 'Plural subject "They" requires "have" in present perfect.', difficulty: 'beginner', type: 'grammar' },
  { id: 'fb-g-3', text: 'Neither the manager nor the employees ___ (was/were/is) available.', answer: 'were', options: ['was', 'were', 'is'], explanation: 'With "neither...nor", verb agrees with nearest subject (employees = plural).', difficulty: 'intermediate', type: 'grammar' },
  { id: 'fb-g-4', text: 'Each of the students ___ (has/have/having) submitted their assignment.', answer: 'has', options: ['has', 'have', 'having'], explanation: '"Each" is singular and requires "has".', difficulty: 'intermediate', type: 'grammar' },
  
  // Vocabulary
  { id: 'fb-v-1', text: 'The manager made a ___ (decide/decision/decisive) to hire more staff.', answer: 'decision', options: ['decide', 'decision', 'decisive'], explanation: '"Decision" is the noun form needed as object of "made".', difficulty: 'beginner', type: 'vocabulary' },
  { id: 'fb-v-2', text: 'The company achieved ___ (remarkable/remarkably/remark) growth this year.', answer: 'remarkable', options: ['remarkable', 'remarkably', 'remark'], explanation: '"Remarkable" is an adjective modifying the noun "growth".', difficulty: 'intermediate', type: 'vocabulary' },
  { id: 'fb-v-3', text: 'Her ___ (perform/performance/performing) exceeded all expectations.', answer: 'performance', options: ['perform', 'performance', 'performing'], explanation: '"Performance" is the noun form needed as subject.', difficulty: 'intermediate', type: 'vocabulary' },
  
  // Tense
  { id: 'fb-t-1', text: 'By next month, I ___ (will complete/will have completed/complete) my training.', answer: 'will have completed', options: ['will complete', 'will have completed', 'complete'], explanation: 'Future perfect for actions completed before a future time.', difficulty: 'intermediate', type: 'tense' },
  { id: 'fb-t-2', text: 'I ___ (work/worked/have been working) here since 2020.', answer: 'have been working', options: ['work', 'worked', 'have been working'], explanation: 'Present perfect continuous with "since" shows ongoing action from past.', difficulty: 'intermediate', type: 'tense' },
  { id: 'fb-t-3', text: 'She ___ (had finished/has finished/finishes) the report before the meeting started.', answer: 'had finished', options: ['had finished', 'has finished', 'finishes'], explanation: 'Past perfect for action completed before another past action.', difficulty: 'advanced', type: 'tense' },
  
  // Prepositions
  { id: 'fb-p-1', text: 'She is responsible ___ (for/of/to) managing the entire department.', answer: 'for', options: ['for', 'of', 'to'], explanation: '"Responsible for" is the correct collocation.', difficulty: 'beginner', type: 'preposition' },
  { id: 'fb-p-2', text: 'We need to comply ___ (with/to/by) the new regulations.', answer: 'with', options: ['with', 'to', 'by'], explanation: '"Comply with" is the correct collocation.', difficulty: 'intermediate', type: 'preposition' },
  { id: 'fb-p-3', text: 'The report consists ___ (of/in/with) three main sections.', answer: 'of', options: ['of', 'in', 'with'], explanation: '"Consists of" is the correct phrase.', difficulty: 'intermediate', type: 'preposition' },
];

// ===== PARAGRAPH CORRECTION =====
export interface CorrectionQuestion extends Question {
  incorrect: string;
  correct: string;
  errors: string[];
}

const correctionBank: CorrectionQuestion[] = [
  {
    id: 'pc-b-1',
    text: '',
    incorrect: 'their are many reasons why peoples should learns english. It help them to communicated with others.',
    correct: 'There are many reasons why people should learn English. It helps them to communicate with others.',
    errors: ['their→There', 'peoples→people', 'learns→learn', 'english→English', 'help→helps', 'communicated→communicate'],
    difficulty: 'beginner',
  },
  {
    id: 'pc-i-1',
    text: '',
    incorrect: 'The meeting was reschedule to next monday because the manager were unavailable. All employee should submited their report before the deadline.',
    correct: 'The meeting was rescheduled to next Monday because the manager was unavailable. All employees should submit their reports before the deadline.',
    errors: ['reschedule→rescheduled', 'monday→Monday', 'were→was', 'employee→employees', 'submited→submit', 'report→reports'],
    difficulty: 'intermediate',
  },
  {
    id: 'pc-a-1',
    text: '',
    incorrect: 'The companys performance have exceeded expectation this quarter. Our revenue growed by 25% compare to last year.',
    correct: "The company's performance has exceeded expectations this quarter. Our revenue grew by 25% compared to last year.",
    errors: ["companys→company's", 'have→has', 'expectation→expectations', 'growed→grew', 'compare→compared'],
    difficulty: 'advanced',
  },
];

// ============== QUESTION SELECTION ==============

/**
 * Get questions with smart rotation and anti-repetition
 */
export function getQuestions<T extends Question>(
  bank: T[],
  count: number,
  difficulty?: Difficulty
): T[] {
  // Filter by difficulty if specified
  let filtered = difficulty ? bank.filter(q => q.difficulty === difficulty) : bank;
  
  // Sort by priority (least recently used first)
  const sorted = filtered.sort((a, b) => {
    const priorityA = getQuestionPriority(a.id);
    const priorityB = getQuestionPriority(b.id);
    return priorityB - priorityA; // Higher priority first
  });
  
  // Add some randomization within similar priorities
  const selected: T[] = [];
  const candidates = [...sorted];
  
  while (selected.length < count && candidates.length > 0) {
    // Pick from top 3 candidates randomly for variety
    const pickRange = Math.min(3, candidates.length);
    const pickIndex = Math.floor(Math.random() * pickRange);
    const question = candidates.splice(pickIndex, 1)[0];
    selected.push(question);
    markQuestionUsed(question.id);
  }
  
  return selected;
}

/**
 * Get a single question
 */
export function getQuestion<T extends Question>(bank: T[], difficulty?: Difficulty): T | null {
  const questions = getQuestions(bank, 1, difficulty);
  return questions[0] || null;
}

/**
 * Shuffle an array (for word arrangement)
 */
export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// ============== EXPORTS ==============

export const questionBanks = {
  readAloud: readAloudBank,
  repeatSentence: repeatSentenceBank,
  shortQuestion: shortQuestionBank,
  sentenceArrangement: sentenceArrangementBank,
  story: storyBank,
  openQuestion: openQuestionBank,
  typing: typingPassageBank,
  dictation: dictationBank,
  fillBlank: fillBlankBank,
  correction: correctionBank,
};

export function getReadAloudQuestion(difficulty?: Difficulty) {
  return getQuestion(readAloudBank, difficulty);
}

export function getRepeatSentence(difficulty?: Difficulty) {
  return getQuestion(repeatSentenceBank, difficulty);
}

export function getShortQuestion(difficulty?: Difficulty) {
  return getQuestion(shortQuestionBank, difficulty);
}

export function getSentenceArrangement(difficulty?: Difficulty) {
  return getQuestion(sentenceArrangementBank, difficulty);
}

export function getStory(difficulty?: Difficulty) {
  return getQuestion(storyBank, difficulty);
}

export function getOpenQuestion(difficulty?: Difficulty) {
  return getQuestion(openQuestionBank, difficulty);
}

export function getTypingPassage(difficulty?: Difficulty) {
  return getQuestion(typingPassageBank, difficulty);
}

export function getDictationSentence(difficulty?: Difficulty) {
  return getQuestion(dictationBank, difficulty);
}

export function getFillBlank(difficulty?: Difficulty) {
  return getQuestion(fillBlankBank, difficulty);
}

export function getCorrection(difficulty?: Difficulty) {
  return getQuestion(correctionBank, difficulty);
}

// ============== WEEKLY REFRESH ==============

export function checkWeeklyRefresh(): boolean {
  const lastRefresh = localStorage.getItem('verspract_last_refresh');
  const now = Date.now();
  
  if (!lastRefresh || (now - parseInt(lastRefresh)) > WEEK_MS) {
    // Clear old usage data for refresh
    const usage = getUsageData();
    const refreshedUsage = usage.map(u => ({
      ...u,
      timesUsed: Math.max(0, u.timesUsed - 2) // Reduce usage count
    }));
    saveUsageData(refreshedUsage);
    localStorage.setItem('verspract_last_refresh', now.toString());
    return true;
  }
  
  return false;
}

// Run refresh check on import
checkWeeklyRefresh();
