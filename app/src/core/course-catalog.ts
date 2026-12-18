// Additive catalog: no migration or mutation of existing study or reward state.
export const courseCatalog = [
  { id: 'D772', title: 'Statistical Data Literacy', assessment: 'OA' },
  { id: 'D756', title: 'IEP Collaboration and Communication', assessment: 'PA' },
  { id: 'D669', title: 'Early Literacy Methods', assessment: 'OA' },
  { id: 'D670', title: 'Elementary Literacy Methods', assessment: 'PA' },
] as const
export type CourseId = (typeof courseCatalog)[number]['id']
export const d670 = {
  id: 'D670',
  sections: [
    {
      competency: '2068.3.1',
      title: 'Analyzes Components of Literacy Acquisition for Elementary Grades',
      lessons: [
        {
          title: 'Characteristics of Literacy Acquisition',
          topics: ['Explicit Vocabulary Instruction', 'Introduction to Writing'],
        },
        { title: 'The Impact of Vocabulary on Reading Comprehension', topics: [] },
        { title: 'Planning for Instruction', topics: [] },
      ],
    },
    {
      competency: '2068.3.2',
      title: 'Plans Literacy Instruction',
      lessons: [
        {
          title: 'Inclusive Literacy Strategies for All Learner Needs',
          topics: [
            'Reading and Writing Instruction for Dyslexia and Dysgraphia',
            'Developmental Language Disorder and Students with Intellectual Disabilities',
            'Lesson 1: Inclusive Literacy Strategies — Summary and Review',
          ],
        },
        {
          title: 'Comprehensive Literacy Intervention Techniques',
          topics: ['Introduction to Comprehensive Literacy Interventions', 'Morphology-Related Strategies'],
        },
        { title: 'Planning Assessments for Instructional Insights and Progress Monitoring', topics: [] },
        { title: 'Vocabulary Instruction and Formative Assessment Integration', topics: [] },
      ],
    },
  ],
  assessment: {
    parts: [
      { id: 'A', title: 'Reading Comprehension Lesson Plan', criteria: ['A1', 'A2', 'A3'] },
      { id: 'B', title: 'Simulated Vocabulary Intervention Lesson', criteria: ['B1', 'B2', 'B3'] },
      { id: 'C', title: 'Reflection on Simulation', criteria: ['C'] },
    ],
    sharedCriteria: ['SOE', 'D', 'E'],
    approvedWords: ['construct', 'transport', 'disrupt', 'destruct', 'dehydrate'],
  },
} as const
// Empty topic lists indicate course materials not yet supplied, not completed lessons.
