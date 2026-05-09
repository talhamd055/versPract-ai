// Typing test passages
export const typingPassages = {
  beginner: [
    "The quick brown fox jumps over the lazy dog.",
    "A journey of a thousand miles begins with a single step.",
    "Practice makes perfect. Keep trying and you will improve.",
    "Good morning! How are you doing today? I hope you are well.",
    "The sun rises in the east and sets in the west every day.",
    "I like to read books and learn new things every day.",
    "She went to the market to buy some fresh vegetables.",
    "The children are playing in the garden with their friends.",
    "Please send me the report by tomorrow morning.",
    "Thank you for your help. I really appreciate it.",
  ],
  intermediate: [
    "Effective communication is essential in the modern workplace. It helps build strong relationships and ensures that projects are completed successfully. Always strive to be clear and concise in your messages.",
    "Technology has transformed the way we live and work. From smartphones to artificial intelligence, these innovations continue to shape our daily experiences and future possibilities.",
    "The meeting has been rescheduled to next Monday at 10 AM. Please confirm your availability and prepare the quarterly report for discussion. Let me know if you have any questions.",
    "Customer satisfaction is our top priority. We are committed to providing excellent service and resolving any issues promptly. Your feedback helps us improve continuously.",
    "Learning a new language opens doors to different cultures and opportunities. It requires dedication, practice, and patience. The rewards, however, are truly worth the effort.",
  ],
  advanced: [
    "In accordance with our company's strategic objectives for the fiscal year, we are implementing comprehensive measures to enhance operational efficiency while maintaining our commitment to sustainable business practices and stakeholder value creation.",
    "The paradigm shift in digital transformation has necessitated a fundamental reevaluation of traditional business models. Organizations must embrace innovation and agility to remain competitive in an increasingly dynamic marketplace.",
    "Pursuant to our discussion regarding the proposed merger and acquisition strategy, I am writing to provide a detailed analysis of the potential synergies, risk factors, and integration challenges that warrant careful consideration by the executive committee.",
    "The intersection of artificial intelligence and human creativity presents unprecedented opportunities for innovation. As we navigate this technological frontier, ethical considerations and responsible development practices must remain at the forefront of our endeavors.",
    "Effective leadership in the twenty-first century requires a nuanced understanding of diverse perspectives, emotional intelligence, and the ability to foster collaborative environments that empower individuals to achieve their fullest potential.",
  ],
};

// Email templates and prompts
export const emailPrompts = [
  {
    id: 1,
    type: 'professional',
    title: 'Meeting Request',
    prompt: 'Write a professional email requesting a meeting with your manager to discuss your quarterly performance review.',
    hints: ['greeting', 'purpose', 'proposed times', 'closing'],
    sampleResponse: `Subject: Request for Quarterly Performance Review Meeting

Dear [Manager's Name],

I hope this email finds you well. I am writing to request a meeting to discuss my quarterly performance review at your earliest convenience.

I believe this would be an excellent opportunity to review my accomplishments, discuss areas for improvement, and align on goals for the upcoming quarter.

Would you be available for a 30-minute meeting sometime this week? I am flexible with timing and can adjust my schedule to accommodate yours.

Thank you for your time and consideration. I look forward to hearing from you.

Best regards,
[Your Name]`,
  },
  {
    id: 2,
    type: 'leave-request',
    title: 'Leave Application',
    prompt: 'Write an email to HR requesting 5 days of annual leave for a family vacation.',
    hints: ['dates', 'reason', 'work coverage', 'contact availability'],
    sampleResponse: `Subject: Annual Leave Request - [Dates]

Dear HR Team,

I am writing to formally request annual leave from [Start Date] to [End Date], totaling 5 working days, for a planned family vacation.

I have coordinated with my team members, and [Colleague Name] has kindly agreed to handle any urgent matters during my absence. All pending projects will be completed or properly handed over before my departure.

I will be reachable via email for any critical issues, though my response time may be delayed.

Please let me know if you require any additional information or documentation.

Thank you for your consideration.

Best regards,
[Your Name]`,
  },
  {
    id: 3,
    type: 'customer-support',
    title: 'Customer Complaint Response',
    prompt: 'Write a professional response to a customer who complained about a delayed delivery.',
    hints: ['apology', 'explanation', 'solution', 'compensation'],
    sampleResponse: `Subject: Re: Order Delivery Delay - Our Sincere Apologies

Dear [Customer Name],

Thank you for bringing this matter to our attention, and I sincerely apologize for the inconvenience caused by the delay in your order delivery.

I understand how frustrating this must be, and I want to assure you that we take such matters very seriously. After investigating, I found that the delay was caused by [reason]. We are taking steps to prevent this from happening in the future.

Your order is now in transit and will be delivered by [Date]. As a gesture of our apology, I have applied a 15% discount to your next purchase.

If you have any further questions or concerns, please don't hesitate to reach out.

Thank you for your patience and understanding.

Warm regards,
[Your Name]
Customer Support Team`,
  },
  {
    id: 4,
    type: 'interview',
    title: 'Thank You After Interview',
    prompt: 'Write a thank you email to the interviewer after a job interview.',
    hints: ['gratitude', 'highlight discussion', 'enthusiasm', 'follow-up'],
    sampleResponse: `Subject: Thank You - [Position] Interview

Dear [Interviewer's Name],

Thank you so much for taking the time to meet with me today to discuss the [Position] role at [Company Name]. I truly enjoyed our conversation and learning more about the team and company culture.

Our discussion about [specific topic discussed] was particularly engaging, and it reinforced my enthusiasm for this opportunity. I am confident that my experience in [relevant skill] would allow me to contribute meaningfully to your team.

I am very excited about the possibility of joining [Company Name] and contributing to [specific project or goal mentioned].

Please don't hesitate to reach out if you need any additional information. I look forward to hearing from you.

Thank you again for this opportunity.

Best regards,
[Your Name]`,
  },
];

// Essay topics
export const essayTopics = [
  {
    id: 1,
    category: 'technology',
    title: 'Impact of Social Media',
    prompt: 'Discuss the positive and negative impacts of social media on modern society.',
    minWords: 150,
    hints: ['communication', 'mental health', 'information spread', 'privacy concerns'],
  },
  {
    id: 2,
    category: 'education',
    title: 'Online vs Traditional Learning',
    prompt: 'Compare and contrast online learning with traditional classroom education.',
    minWords: 150,
    hints: ['accessibility', 'interaction', 'flexibility', 'effectiveness'],
  },
  {
    id: 3,
    category: 'work-culture',
    title: 'Remote Work Revolution',
    prompt: 'Analyze the benefits and challenges of remote work culture.',
    minWords: 150,
    hints: ['productivity', 'work-life balance', 'collaboration', 'technology'],
  },
  {
    id: 4,
    category: 'personal',
    title: 'A Memorable Experience',
    prompt: 'Describe a memorable experience that changed your perspective on life.',
    minWords: 120,
    hints: ['setting', 'events', 'emotions', 'lessons learned'],
  },
  {
    id: 5,
    category: 'technology',
    title: 'Artificial Intelligence',
    prompt: 'Discuss how artificial intelligence is transforming various industries.',
    minWords: 150,
    hints: ['healthcare', 'education', 'business', 'ethical concerns'],
  },
];

// Dictation sentences
export const dictationSentences = [
  { id: 1, text: "Please submit your report by Friday afternoon.", difficulty: 'beginner' },
  { id: 2, text: "The conference will be held in the main auditorium.", difficulty: 'beginner' },
  { id: 3, text: "I would like to schedule a meeting for next week.", difficulty: 'beginner' },
  { id: 4, text: "The quarterly sales figures exceeded our expectations significantly.", difficulty: 'intermediate' },
  { id: 5, text: "We appreciate your continued support and valuable feedback.", difficulty: 'intermediate' },
  { id: 6, text: "The project timeline has been adjusted to accommodate the new requirements.", difficulty: 'intermediate' },
  { id: 7, text: "Implementation of the proposed strategy requires comprehensive stakeholder alignment.", difficulty: 'advanced' },
  { id: 8, text: "The committee has unanimously approved the budget allocation for the fiscal year.", difficulty: 'advanced' },
];

// Fill in the blanks exercises
export const fillBlanksExercises = [
  {
    id: 1,
    type: 'grammar',
    sentence: "She ___ (go/goes/going) to the office every day.",
    answer: "goes",
    explanation: "Use 'goes' because the subject 'She' is third person singular and the sentence is in simple present tense.",
  },
  {
    id: 2,
    type: 'grammar',
    sentence: "They ___ (have/has/having) completed the project.",
    answer: "have",
    explanation: "Use 'have' with plural subjects like 'They' in present perfect tense.",
  },
  {
    id: 3,
    type: 'vocabulary',
    sentence: "The manager made a ___ (decide/decision/decisive) to hire more staff.",
    answer: "decision",
    explanation: "'Decision' is the noun form needed here as the object of 'made'.",
  },
  {
    id: 4,
    type: 'tense',
    sentence: "By next month, I ___ (will complete/will have completed/complete) my training.",
    answer: "will have completed",
    explanation: "Use future perfect tense for actions that will be completed before a specific future time.",
  },
  {
    id: 5,
    type: 'grammar',
    sentence: "Neither the manager nor the employees ___ (was/were/is) available.",
    answer: "were",
    explanation: "When 'neither...nor' connects subjects, the verb agrees with the nearest subject 'employees' (plural).",
  },
  {
    id: 6,
    type: 'preposition',
    sentence: "She is responsible ___ (for/of/to) managing the entire department.",
    answer: "for",
    explanation: "'Responsible for' is the correct preposition combination.",
  },
  {
    id: 7,
    type: 'vocabulary',
    sentence: "The company achieved ___ (remarkable/remarkably/remark) growth this year.",
    answer: "remarkable",
    explanation: "'Remarkable' is an adjective modifying the noun 'growth'.",
  },
  {
    id: 8,
    type: 'tense',
    sentence: "I ___ (work/worked/have been working) here since 2020.",
    answer: "have been working",
    explanation: "Use present perfect continuous with 'since' to show an action that started in the past and continues.",
  },
];

// Paragraph correction exercises
export const paragraphCorrections = [
  {
    id: 1,
    difficulty: 'beginner',
    incorrect: "their are many reasons why peoples should learns english. It help them to communicated with other and find better job. english is speak in many countrys around the world.",
    correct: "There are many reasons why people should learn English. It helps them to communicate with others and find better jobs. English is spoken in many countries around the world.",
    errors: ['their/there', 'peoples/people', 'learns/learn', 'help/helps', 'communicated/communicate', 'other/others', 'job/jobs', 'english/English', 'speak/spoken', 'countrys/countries'],
  },
  {
    id: 2,
    difficulty: 'intermediate',
    incorrect: "The meeting was reschedule to next monday because the manager were unavailable. All employee should submited their report before the deadline. We doesnt accept late submission.",
    correct: "The meeting was rescheduled to next Monday because the manager was unavailable. All employees should submit their reports before the deadline. We do not accept late submissions.",
    errors: ['reschedule/rescheduled', 'monday/Monday', 'were/was', 'employee/employees', 'submited/submit', 'report/reports', 'doesnt/do not', 'submission/submissions'],
  },
  {
    id: 3,
    difficulty: 'advanced',
    incorrect: "The companys performance have exceeded expectation this quarter. Our revenue growed by 25% compare to last year. The board of director are very satisfy with these result and have approve additional funding.",
    correct: "The company's performance has exceeded expectations this quarter. Our revenue grew by 25% compared to last year. The board of directors is very satisfied with these results and has approved additional funding.",
    errors: ["companys/company's", 'have/has', 'expectation/expectations', 'growed/grew', 'compare/compared', 'director/directors', 'are/is', 'satisfy/satisfied', 'result/results', 'approve/approved'],
  },
];

// Writing coach responses
export const writingCoachResponses: Record<string, string> = {
  grammar: `**Common Grammar Mistakes & How to Fix Them:**

1. **Subject-Verb Agreement**
   ❌ "The team are working" → ✅ "The team is working"
   (Collective nouns are usually singular)

2. **Tense Consistency**
   ❌ "She went to the store and buys milk"
   ✅ "She went to the store and bought milk"

3. **Article Usage**
   - Use 'a' before consonant sounds: a book, a university
   - Use 'an' before vowel sounds: an apple, an hour

4. **Its vs It's**
   - "Its" = possessive (The dog wagged its tail)
   - "It's" = it is (It's raining today)

🇮🇳 **Hindi mein samjhein:** Subject aur verb ka number match hona chahiye. "Team" ek group hai, isliye singular verb "is" use karein.`,

  professional: `**Tips for Professional Writing:**

1. **Be Clear & Concise**
   ❌ "I am writing to inform you that..."
   ✅ "I'm reaching out because..."

2. **Use Active Voice**
   ❌ "The report was submitted by me"
   ✅ "I submitted the report"

3. **Professional Phrases:**
   - "I appreciate your assistance"
   - "Please find attached"
   - "I look forward to hearing from you"
   - "Thank you for your consideration"

4. **Avoid These:**
   - Slang and informal language
   - Excessive exclamation marks!!!
   - ALL CAPS (feels like shouting)

🇮🇳 **Simple tip:** Professional email likhte waqt seedha point pe aayein aur respectful tone rakhein.`,

  vocabulary: `**Improve Your Vocabulary:**

**Instead of "Good":**
- Excellent, Outstanding, Exceptional, Remarkable

**Instead of "Bad":**
- Poor, Inadequate, Unsatisfactory, Subpar

**Instead of "Important":**
- Crucial, Essential, Vital, Significant

**Instead of "Help":**
- Assist, Support, Facilitate, Aid

**Power Words for Business:**
- Innovative, Strategic, Efficient
- Comprehensive, Substantial, Optimal
- Leverage, Implement, Streamline

🇮🇳 **Vocabulary tip:** Roz 5 naye words seekhein aur unhe sentences mein use karein.`,

  email: `**Professional Email Structure:**

**1. Subject Line:** Clear and specific
   ✅ "Meeting Request: Q4 Budget Review - Nov 15"
   ❌ "Meeting"

**2. Greeting:**
   - Formal: "Dear Mr./Ms. [Name],"
   - Semi-formal: "Hello [Name],"

**3. Opening:** State your purpose immediately
   "I am writing to request/inquire/inform..."

**4. Body:** Keep paragraphs short (2-3 sentences)

**5. Closing:**
   - "Best regards,"
   - "Thank you,"
   - "Sincerely,"

**6. Signature:** Name, title, contact info

🇮🇳 **Email tip:** Subject line mein clearly likho email kis baare mein hai. Busy logon ke liye asaan hota hai.`,
};
