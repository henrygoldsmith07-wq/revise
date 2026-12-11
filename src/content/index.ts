import { scopeGcseQuestion } from "./gcse-question-scope";
import { gcseChemistryCourseQuestions } from "./questions/gcse-chemistry-course";
import { gcsePhysicsCourseQuestions } from "./questions/gcse-physics-course";
import type { Id, Misconception, Question } from "@/domain/types";
import { honestQuestion } from "@/domain/curriculum/honesty";
import { applyPhysicsAnswerGuards } from "./questions/physics-answer-guards";
import { enrichCuratedPhysicsLearning } from "./questions/physics-part-learning";
import { biologyQuestions } from "./questions/biology";
import { aqaAlevelBoardTopicQuestions } from "./questions/aqa-alevel-board-topics";
import { biologyAqaQuestions } from "./questions/biology-aqa";
import { biologyAqaExtraQuestions } from "./questions/biology-aqa-extra";
import { aqaGcseQuestions } from "./questions/aqa-gcse";
import { aqaGcsePracticalQuestions } from "./questions/aqa-gcse-practical";
import { aqaGcseSynopticQuestions } from "./questions/aqa-gcse-synoptic";
import { aqaPsychologyQuestions } from "./questions/aqa-new-subjects-psychology";
import { aqaComputerScienceQuestions } from "./questions/aqa-new-subjects-computer-science";
import { aqaEconomicsQuestions } from "./questions/aqa-new-subjects-economics";
import { biologyExtraQuestions } from "./questions/biology-extra";
import { chemistryQuestions } from "./questions/chemistry";
import { chemistryAqaQuestions } from "./questions/chemistry-aqa";
import { chemistryAqaExtraQuestions } from "./questions/chemistry-aqa-extra";
import { chemistryExtraQuestions } from "./questions/chemistry-extra";
import { mathsQuestions } from "./questions/maths";
import { mathsAqaQuestions } from "./questions/maths-aqa";
import { mathsAqaExtraQuestions } from "./questions/maths-aqa-extra";
import { mathsExtraQuestions } from "./questions/maths-extra";
import { physicsQuestions } from "./questions/physics";
import { physicsAqaQuestions } from "./questions/physics-aqa";
import { physicsAqaExtraQuestions } from "./questions/physics-aqa-extra";
import { physicsExtraQuestions } from "./questions/physics-extra";
import { authenticExpansionQuestions } from "./questions/massive-authentic";
import { gcseExpansionQuestions } from "./questions/gcse-expansion";
import { edexcelExpansionQuestions } from "./questions/edexcel-expansion";
import { dataExpansionQuestions } from "./questions/data-expansion";
import { unfamiliarContextQuestions } from "./questions/unfamiliar-context";
import { authenticSourceQuestions } from "./questions/authentic-source";
import { ocrAuthoredQuestions } from "./questions/ocr-authored";
import { extendedResponseQuestions } from "./questions/extended-responses";
import { evidenceExpansionQuestions } from "./questions/evidence-expansion";
import { flagshipPhysicsDepthQuestions } from "./questions/flagship-physics-depth";
import { physicsCoverageQuestions } from "./questions/physics-coverage";
import { physicsStatementCoverageQuestions } from "./questions/physics-statement-coverage";
import { physicsReasoningDepthQuestions } from "./questions/physics-reasoning-depth";
import { wjecAlevelExpansionQuestions } from "./questions/wjec-alevel-expansion";
import { wjecRepairDepthQuestions } from "./questions/wjec-repair-depth";
import { wjecRecallProbeQuestions } from "./questions/wjec-recall-probes";
import { wjecPhysicsDeepQuestions } from "./questions/wjec-physics-deep";
import { wjecPhysicsQualityExpansionQuestions } from "./questions/wjec-physics-quality-expansion";
import {
  physicsCapacitorEnergyQuestions,
  physicsCapacitorRcQuestions,
} from "./questions/physics-capacitors.generated";
import { physicsMotionGraphQuestions } from "./questions/physics-motion-graphs";
import { physicsDepth50MechanicsQuestions } from "./questions/physics-depth-50-mechanics";
import { physicsDepth50CircuitsFieldsQuestions } from "./questions/physics-depth-50-circuits-fields";
import { physicsTransferLinkedQuestions } from "./questions/physics-transfer-linked";
import { physicsDepth50AppliedQuestions } from "./questions/physics-depth-50-applied";
import { physicsDepth50OrbitsQuestions } from "./questions/physics-depth-50-orbits";
import { physicsDepthNearCompleteCoreQuestions } from "./questions/physics-depth-near-complete-core";
import { physicsDepthNearCompleteMaterialsQuestions } from "./questions/physics-depth-near-complete-materials";
import { physicsDepthNearCompleteWavesQuestions } from "./questions/physics-depth-near-complete-waves";
import { physicsDepthNearCompleteQuantumQuestions } from "./questions/physics-depth-near-complete-quantum";
import { physicsDepthNearCompleteGapQuestions } from "./questions/physics-depth-near-complete-gaps";
import { physicsDepthCompletionEnergyQuantumQuestions } from "./questions/physics-depth-completion-energy-quantum";
import { physicsDepthCompletionCircuitsMechanicsQuestions } from "./questions/physics-depth-completion-circuits-mechanics";
import { physicsDepthCompletionFieldsThermalNuclearQuestions } from "./questions/physics-depth-completion-fields-thermal-nuclear";
import { physicsDepthCompletionPracticalQuestions } from "./questions/physics-depth-completion-practical";
import { wjecMathsQualityQuestions } from "./questions/wjec-maths-quality";
import { wjecMathsQualityExpansionQuestions } from "./questions/wjec-maths-quality-expansion";
import { wjecBiologyQualityQuestions } from "./questions/wjec-biology-quality";
import { wjecBiologyAsDepthQuestions } from "./questions/wjec-biology-as-depth";
import { wjecChemistryAsDepthQuestions } from "./questions/wjec-chemistry-as-depth";
import { wjecChemistryQualityQuestions } from "./questions/wjec-chemistry-quality";
import { wjecFlagshipDepthQuestions, wjecFlagshipDepthCounts } from "./questions/wjec-flagship-depth";
import { misconceptionsForTopic, seedMisconceptions } from "./misconceptions";
import humanVerificationLedger from "./reviews/wjec-human-verification.json";
import wjecReleaseSet from "./reviews/wjec-release-set.json";
import { applyHumanVerificationLedger } from "@/domain/human-verification-ledger";
import { resolveWjecReleaseSet } from "@/domain/wjec-release-set";

export { seedCards, seedCardsForTopic, makeCloze } from "./seed-cards";
export { authoredDiagrams, diagramForTopic } from "./diagram-cards";
export { CONTENT_SCHEMAS, contentCardSchema, contentQuestionPartSchema, contentQuestionSchema, contentTopicSchema } from "./schema";
export { pipelineQuestion, pipelineTopic, validateProvenance, validateSpecMapping } from "./pipeline";

/** The authored question bank. Uploaded and AI-generated questions live in
 *  IndexedDB alongside these and are treated identically everywhere else. */
const BASE_SEED_QUESTIONS: Question[] = [
  ...flagshipPhysicsDepthQuestions,
  ...evidenceExpansionQuestions,
  ...authenticExpansionQuestions,
  ...gcseExpansionQuestions,
  ...edexcelExpansionQuestions,
  ...dataExpansionQuestions,
  ...unfamiliarContextQuestions,
  ...authenticSourceQuestions,
  ...ocrAuthoredQuestions,
  ...extendedResponseQuestions,
  ...mathsQuestions,
  ...mathsExtraQuestions,
  ...biologyQuestions,
  ...biologyExtraQuestions,
  ...chemistryQuestions,
  ...chemistryExtraQuestions,
  ...physicsQuestions,
  ...physicsExtraQuestions,
  ...wjecAlevelExpansionQuestions,
  ...wjecPhysicsQualityExpansionQuestions,
  ...physicsCoverageQuestions,
  ...physicsStatementCoverageQuestions,
  ...physicsReasoningDepthQuestions,
  ...physicsCapacitorEnergyQuestions,
  ...physicsCapacitorRcQuestions,
  ...physicsMotionGraphQuestions,
  ...physicsDepth50MechanicsQuestions,
  ...physicsDepth50CircuitsFieldsQuestions,
  ...physicsDepth50AppliedQuestions,
  ...physicsDepth50OrbitsQuestions,
  ...physicsDepthNearCompleteCoreQuestions,
  ...physicsDepthNearCompleteMaterialsQuestions,
  ...physicsDepthNearCompleteWavesQuestions,
  ...physicsDepthNearCompleteQuantumQuestions,
  ...physicsDepthNearCompleteGapQuestions,
  ...physicsDepthCompletionEnergyQuantumQuestions,
  ...physicsDepthCompletionCircuitsMechanicsQuestions,
  ...physicsDepthCompletionFieldsThermalNuclearQuestions,
  ...physicsDepthCompletionPracticalQuestions,
  ...physicsTransferLinkedQuestions,
  ...wjecMathsQualityQuestions,
  ...wjecMathsQualityExpansionQuestions,
  ...wjecBiologyQualityQuestions,
  ...wjecBiologyAsDepthQuestions,
  ...wjecChemistryAsDepthQuestions,
  ...wjecChemistryQualityQuestions,
  // The Maths/Biology/Chemistry depth pack (wjecFlagshipDepthQuestions) is
  // deliberately not in the learner bank: its parts are stitched from brief
  // fragments (repeated stems, filler mark-scheme sentences, internal ids)
  // and read as nonsense. It stays exported for the authoring audits only.
  ...biologyAqaQuestions,
  ...biologyAqaExtraQuestions,
  ...chemistryAqaQuestions,
  ...chemistryAqaExtraQuestions,
  ...mathsAqaQuestions,
  ...mathsAqaExtraQuestions,
  ...physicsAqaQuestions,
  ...physicsAqaExtraQuestions,
  ...aqaAlevelBoardTopicQuestions,
  ...aqaGcseQuestions,
  ...aqaGcsePracticalQuestions,
  ...aqaGcseSynopticQuestions,
  ...gcsePhysicsCourseQuestions,
  ...gcseChemistryCourseQuestions,
  ...aqaPsychologyQuestions,
  ...aqaComputerScienceQuestions,
  ...aqaEconomicsQuestions,
  ...wjecRepairDepthQuestions,
  ...wjecRecallProbeQuestions,
  // Keep the generated Physics depth pack after the curated bank so a fresh
  // learner sees reviewed authored items first. Coverage and adaptive
  // selection are keyed by ids, not array position.
  ...wjecPhysicsDeepQuestions,
]
  // GCSE subjects keep only the questions on their GCSE course, retagged to
  // the GCSE outline (./gcse-question-scope.ts).
  .flatMap(scopeGcseQuestion)
  .map(honestQuestion);

const authoredSeedQuestions = enrichCuratedPhysicsLearning(BASE_SEED_QUESTIONS);
const ledgerApplication = applyHumanVerificationLedger(authoredSeedQuestions, humanVerificationLedger);
const releaseSetApplication = resolveWjecReleaseSet(authoredSeedQuestions, wjecReleaseSet);

/** Current runtime bank after exact-fingerprint human attestations are applied. */
export const seedQuestions: Question[] = applyPhysicsAnswerGuards(ledgerApplication.questions);
/** CI/operator diagnostics; historical fingerprints are non-blocking audit history. */
export const seedHumanVerificationLedgerIssues = ledgerApplication.issues;
/** Explicit operator-selected release candidates. Selection is not approval. */
export const seedWjecReleaseQuestionIds = releaseSetApplication.questionIds;
export const seedWjecReleaseSetIssues = releaseSetApplication.issues;
export function isSeedWjecReleaseQuestion(question: Question): boolean {
  return seedWjecReleaseQuestionIds.has(question.id);
}

export { aqaGcsePracticalQuestions, aqaGcseQuestions, aqaGcseSynopticQuestions, authenticExpansionQuestions };
export { aqaComputerScienceQuestions, aqaEconomicsQuestions, aqaPsychologyQuestions };
export { gcseExpansionQuestions };
export { gcseChemistryCourseQuestions, gcsePhysicsCourseQuestions };
export { edexcelExpansionQuestions };
export { dataExpansionQuestions };
export { unfamiliarContextQuestions };
export { authenticSourceQuestions };
export { ocrAuthoredQuestions };
export { extendedResponseQuestions };
export { wjecAlevelExpansionQuestions };
export { wjecPhysicsDeepQuestions };
export { wjecPhysicsQualityExpansionQuestions };
export { physicsCoverageQuestions };
export { physicsReasoningDepthQuestions };
export { physicsDepthNearCompleteCoreQuestions, physicsDepthNearCompleteMaterialsQuestions, physicsDepthNearCompleteWavesQuestions, physicsDepthNearCompleteQuantumQuestions, physicsDepthNearCompleteGapQuestions };
export { physicsDepthCompletionEnergyQuantumQuestions, physicsDepthCompletionCircuitsMechanicsQuestions, physicsDepthCompletionFieldsThermalNuclearQuestions, physicsDepthCompletionPracticalQuestions };
export { wjecFlagshipDepthQuestions, wjecFlagshipDepthCounts };

export function seedQuestionsForSubject(subjectId: Id): Question[] {
  return seedQuestions.filter((q) => q.subjectId === subjectId);
}

export function seedQuestionsForTopic(topicId: Id): Question[] {
  return seedQuestions.filter((q) => q.topicIds.includes(topicId));
}

// --- misconception library -------------------------------------------------

export { seedMisconceptions };

export function misconceptionsForSubject(subjectId: Id): Misconception[] {
  return seedMisconceptions.filter((m) => m.subjectId === subjectId);
}

export { misconceptionsForTopic };

export function misconceptionById(id: Id): Misconception | undefined {
  return seedMisconceptions.find((m) => m.id === id);
}
