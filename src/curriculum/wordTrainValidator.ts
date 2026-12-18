import type { SentenceSlotRole, WordTrainBlock } from './types';

export interface TrainSelection {
  subject?: WordTrainBlock;
  verb?: WordTrainBlock;
  complement?: WordTrainBlock;
}

export interface TrainValidationResult {
  valid: boolean;
  reason?: 'missing-part' | 'subject-verb-agreement' | 'silly-locked' | 'meaning-mismatch';
  suggestedHintRole?: SentenceSlotRole;
  sentence: string;
}

/** Validates subject-verb-complement grammar and Silly Mode rules for Word Train. */
export function validateWordTrain(
  selection: TrainSelection,
  sillyMode: boolean
): TrainValidationResult {
  const { subject, verb, complement } = selection;
  if (!subject || !verb || !complement) {
    const missing: SentenceSlotRole = !subject
      ? 'subject'
      : !verb
      ? 'verb'
      : 'complement';
    return {
      valid: false,
      reason: 'missing-part',
      suggestedHintRole: missing,
      sentence: '',
    };
  }

  if (
    subject.numberType &&
    verb.numberType &&
    subject.numberType !== verb.numberType
  ) {
    return {
      valid: false,
      reason: 'subject-verb-agreement',
      suggestedHintRole: 'verb',
      sentence: '',
    };
  }

  const usesSillyPart = Boolean(subject.isSillyOk || complement.isSillyOk);
  if (usesSillyPart && !sillyMode) {
    return {
      valid: false,
      reason: 'silly-locked',
      suggestedHintRole: 'complement',
      sentence: '',
    };
  }

  if (verb.verbKind === 'action-eat' && complement.complementKind === 'place' && !sillyMode) {
    return {
      valid: false,
      reason: 'meaning-mismatch',
      suggestedHintRole: 'complement',
      sentence: '',
    };
  }

  if (
    (verb.verbKind === 'action-sleep' || verb.verbKind === 'action-jump' || verb.verbKind === 'action-play') &&
    complement.complementKind === 'food' &&
    !sillyMode
  ) {
    return {
      valid: false,
      reason: 'meaning-mismatch',
      suggestedHintRole: 'complement',
      sentence: '',
    };
  }

  if (subject.subjectKind === 'fruit' && verb.verbKind === 'action-eat' && !sillyMode) {
    return {
      valid: false,
      reason: 'meaning-mismatch',
      suggestedHintRole: 'subject',
      sentence: '',
    };
  }

  const sentence = `${subject.text} ${verb.text} ${complement.text}!`;
  return { valid: true, sentence };
}
