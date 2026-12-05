export type LanguageCode = 'en' | 'hi' | 'as';

export type RiskLevel = 'Low' | 'Medium' | 'High' | 'Critical';

export type ConfidenceLevel = 'Low' | 'Moderate' | 'High';

export type ScanInputType =
  | 'sms'
  | 'whatsapp'
  | 'email'
  | 'url'
  | 'screenshot'
  | 'transcript';

export interface UrlInspectionResult {
  normalizedUrl: string;
  hostname: string;
  isValidSyntax: boolean;
  riskSignals: string[];
  hasHighRiskSignals: boolean;
  isShortener: boolean;
  isOfficialGovOrBankHint: boolean;
  summary: string;
}

export interface ScanResult {
  risk_level: RiskLevel;
  scam_category: string;
  manipulation_tactics: string[];
  suspicious_indicators: string[];
  sender_intention: string;
  requested_action: string;
  possible_consequences: string;
  explanation: string;
  safety_recommendations: string[];
  evidence_from_submission: string[];
  confidence: ConfidenceLevel;
  uncertainty: string;
  url_inspection?: UrlInspectionResult;
  analysis_source: 'gemini-ai' | 'offline-demo';
  disclaimer: string;
}

export type JourneyStageId =
  | 'CONTACT'
  | 'TRUST'
  | 'PRESSURE'
  | 'REQUEST'
  | 'POTENTIAL_LOSS';

export interface JourneyStage {
  stage: JourneyStageId;
  stage_label: string;
  detected: boolean;
  what_sender_said: string;
  possible_goal: string;
  why_suspicious: string;
  what_to_do: string;
  is_stop_point: boolean;
}

export interface JourneyResult {
  overall_risk: RiskLevel;
  scam_pattern: string;
  stop_and_verify_stage: JourneyStageId;
  stop_and_verify_reason: string;
  summary_explanation: string;
  stages: JourneyStage[];
  tactics_detected: string[];
  confidence: ConfidenceLevel;
  uncertainty: string;
  analysis_source: 'gemini-ai' | 'offline-demo';
}

export type PaymentVerdict =
  | 'STOP AND VERIFY'
  | 'HIGH RISK'
  | 'NO OBVIOUS WARNING FOUND — VERIFY INDEPENDENTLY';

export interface PaymentCheckEvaluation {
  verdict: PaymentVerdict;
  headline: string;
  plain_explanation: string;
  why_dangerous: string;
  verification_steps: string[];
  checklist: string[];
}

export interface ScanHistoryItem {
  id: string;
  createdAt: string;
  inputType: ScanInputType;
  snippet: string;
  url?: string;
  result: ScanResult;
}

export interface TrustedContact {
  id: string;
  name: string;
  relationship: string;
  phone: string;
  preferredLanguage: LanguageCode;
  roleNote: string;
}

export interface FamilyGroupState {
  groupName: string;
  protectedMemberName: string;
  emergencyNote: string;
  contacts: TrustedContact[];
  checklistCompleted: string[];
  savedSummaries: Array<{
    id: string;
    createdAt: string;
    amount: string;
    claimedIdentity: string;
    reason: string;
    summaryText: string;
  }>;
}

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  steps?: string[];
  warningNote?: string;
  source?: 'gemini-ai' | 'offline-demo';
  timestamp: string;
}
