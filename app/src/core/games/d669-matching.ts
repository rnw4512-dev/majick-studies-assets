import type { MatchPack } from './matching-engine'
export const pillars: MatchPack = {
  id: 'd669-pillars',
  course: 'D669',
  title: 'The Pillars Chamber',
  targets: [
    { id: 'pa', label: 'Phonemic awareness' },
    { id: 'ph', label: 'Phonics' },
    { id: 'fl', label: 'Fluency' },
    { id: 'vo', label: 'Vocabulary' },
    { id: 'co', label: 'Comprehension' },
  ],
  items: [
    {
      id: 'p1',
      label: 'Students orally delete /s/ from stop.',
      target: 'pa',
      why: 'Manipulating individual spoken sounds is phonemic awareness.',
    },
    {
      id: 'p2',
      label: 'Students connect sh with its sound in printed words.',
      target: 'ph',
      why: 'Sound-symbol correspondence is phonics.',
    },
    {
      id: 'p3',
      label: 'Students echo a teacher’s expressive reading.',
      target: 'fl',
      why: 'Echo reading models prosody and supports fluency.',
    },
    {
      id: 'p4',
      label: 'Students analyze the meanings of the affixes in reusable.',
      target: 'vo',
      why: 'The purpose is understanding word meanings through morphology.',
    },
    {
      id: 'p5',
      label: 'Students justify a character’s motive using textual evidence.',
      target: 'co',
      why: 'Inference constructs meaning from the text.',
    },
  ],
}
export const rope: MatchPack = {
  id: 'd669-rope',
  course: 'D669',
  title: 'The Knowledge Weaver',
  targets: [
    { id: 'bg', label: 'Background knowledge', group: 'Language comprehension' },
    { id: 'v', label: 'Vocabulary', group: 'Language comprehension' },
    { id: 'ls', label: 'Language structures', group: 'Language comprehension' },
    { id: 'vr', label: 'Verbal reasoning', group: 'Language comprehension' },
    { id: 'lk', label: 'Literacy knowledge', group: 'Language comprehension' },
    { id: 'pa', label: 'Phonological awareness', group: 'Word recognition' },
    { id: 'd', label: 'Decoding', group: 'Word recognition' },
    { id: 'sr', label: 'Sight recognition', group: 'Word recognition' },
  ],
  items: [
    {
      id: 'r1',
      label: 'Build knowledge about habitats before reading.',
      target: 'bg',
      why: 'Topic knowledge supports language comprehension.',
    },
    { id: 'r2', label: 'Explain the meaning of migrate.', target: 'v', why: 'Word meaning belongs to vocabulary.' },
    {
      id: 'r3',
      label: 'Analyze how a dependent clause relates to a main clause.',
      target: 'ls',
      why: 'Syntax is a language structure.',
    },
    {
      id: 'r4',
      label: 'Infer a cause that the author does not explicitly state.',
      target: 'vr',
      why: 'Inference draws on verbal reasoning.',
    },
    {
      id: 'r5',
      label: 'Use headings and captions to navigate an informational text.',
      target: 'lk',
      why: 'Text conventions belong to literacy knowledge.',
    },
    {
      id: 'r6',
      label: 'Identify rhyming spoken words.',
      target: 'pa',
      why: 'Rhyming concerns spoken sound structures.',
    },
    {
      id: 'r7',
      label: 'Blend grapheme sounds to read an unfamiliar word.',
      target: 'd',
      why: 'Decoding translates print to speech.',
    },
    {
      id: 'r8',
      label: 'Immediately recognize a familiar written word.',
      target: 'sr',
      why: 'Automatic familiar-word recognition is sight recognition.',
    },
  ],
}

pillars.items.push(
  ...[
    {
      id: 'p6',
      target: 'pa',
      label: 'Orally blend /m/ /a/ /p/ without showing letters.',
      why: 'Blending individual spoken phonemes is phonemic awareness.',
    },
    {
      id: 'p7',
      target: 'ph',
      label: 'Read and spell words containing the vowel team ai.',
      why: 'Connecting printed vowel patterns with sounds is phonics.',
    },
    {
      id: 'p8',
      target: 'fl',
      label: 'Reread a familiar passage with modeled phrasing.',
      why: 'Supported rereading develops automaticity and expression.',
    },
    {
      id: 'p9',
      target: 'vo',
      label: 'Use examples and nonexamples to explore the meaning of fragile.',
      why: 'Exploring word meaning develops vocabulary.',
    },
    {
      id: 'p10',
      target: 'co',
      label: 'Explain how a detail supports the main idea of an article.',
      why: 'Connecting details to the main idea develops comprehension.',
    },
    {
      id: 'p11',
      target: 'pa',
      label: 'Say the word cat without its final /t/ sound.',
      why: 'Deleting a spoken phoneme is phonemic awareness.',
    },
    {
      id: 'p12',
      target: 'ph',
      label: 'Map the four phonemes in stop to their written letters.',
      why: 'Mapping sound to print is phonics.',
    },
    {
      id: 'p13',
      target: 'fl',
      label: 'Read a dialogue aloud using punctuation to guide expression.',
      why: 'Phrasing and expression are elements of fluency.',
    },
    {
      id: 'p14',
      target: 'vo',
      label: 'Explain how the prefix mis- changes the meaning of misjudge.',
      why: 'Analysis of meaningful word parts builds vocabulary.',
    },
    {
      id: 'p15',
      target: 'co',
      label: 'Compare the motivations of two characters using story details.',
      why: 'Interpreting and integrating textual evidence develops comprehension.',
    },
  ],
)
rope.items.push(
  ...[
    {
      id: 'r9',
      target: 'bg',
      label: 'Discuss how evaporation works before reading an article about clouds.',
      why: 'Relevant topic knowledge supports comprehension.',
    },
    {
      id: 'r10',
      target: 'v',
      label: 'Explain the difference between enormous and tiny.',
      why: 'Knowing word meanings supports vocabulary.',
    },
    {
      id: 'r11',
      target: 'ls',
      label: 'Explain which noun a pronoun refers to in a complex sentence.',
      why: 'Pronoun relationships are part of language structures.',
    },
    {
      id: 'r12',
      target: 'vr',
      label: 'Determine whether a conclusion follows from clues in a passage.',
      why: 'Drawing a logical inference uses verbal reasoning.',
    },
    {
      id: 'r13',
      target: 'lk',
      label: 'Recognize that an index directs readers to pages about a topic.',
      why: 'Knowledge of book conventions is literacy knowledge.',
    },
    {
      id: 'r14',
      target: 'pa',
      label: 'Clap the spoken syllables in butterfly.',
      why: 'Syllable segmentation is phonological awareness.',
    },
    {
      id: 'r15',
      target: 'd',
      label: 'Use the silent-e pattern to read an unfamiliar printed word.',
      why: 'Applying grapheme-sound patterns supports decoding.',
    },
    {
      id: 'r16',
      target: 'sr',
      label: 'Instantly identify a previously mapped familiar printed word.',
      why: 'Automatic word recognition is sight recognition.',
    },
    {
      id: 'r17',
      target: 'bg',
      label: 'Connect knowledge of seasons to a text about migration.',
      why: 'Prior topic knowledge helps construct meaning.',
    },
    {
      id: 'r18',
      target: 'v',
      label: 'Use a definition and example to explain the word scarce.',
      why: "Understanding a word's meaning develops vocabulary.",
    },
    {
      id: 'r19',
      target: 'ls',
      label: 'Interpret how the conjunction because connects two clauses.',
      why: 'Understanding clause relationships uses language structures.',
    },
    {
      id: 'r20',
      target: 'vr',
      label: 'Infer why a character conceals a letter using clues.',
      why: 'Inference uses verbal reasoning.',
    },
    {
      id: 'r21',
      target: 'lk',
      label: 'Identify the role of a narrator in a fictional text.',
      why: 'Knowledge of genre and narrative conventions is literacy knowledge.',
    },
    {
      id: 'r22',
      target: 'pa',
      label: 'Orally substitute /m/ for /s/ in sat.',
      why: 'Manipulating individual speech sounds is phonological awareness.',
    },
    {
      id: 'r23',
      target: 'd',
      label: 'Blend the sounds represented by sh, o and p to read shop.',
      why: 'Connecting written patterns to spoken words is decoding.',
    },
    {
      id: 'r24',
      target: 'sr',
      label: 'Recognize a well-learned irregular word automatically.',
      why: 'Automatic recognition of familiar words is sight recognition.',
    },
  ],
)
