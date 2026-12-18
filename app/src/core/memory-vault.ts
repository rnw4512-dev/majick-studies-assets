// D669's Memory Vault: the shared vault bound to D669. Cards for every course live in one saved
// vault (memoryVaultV1); each course reviews only the cards for its own questions.
import { createMemoryVault } from './course/memory-vault'
import { d669Content } from './d669-content'
import { d669Study } from './d669-study'
import { d669Adaptive } from './adaptive-learning'
import { d669Readiness } from './oa-readiness'

export type { MemoryCard } from './course/memory-vault'
export const d669MemoryVault = createMemoryVault(d669Content, d669Study, d669Adaptive, d669Readiness)
export const { MEMORY_INTERVALS, readMemoryVault, memoryVault, isDueToday, reviewMemoryCard } = d669MemoryVault
