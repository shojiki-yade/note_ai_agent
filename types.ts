export enum WorkflowStep {
  C3_ANALYSIS,
  READER_INSIGHTS,
  OUTLINE_DESIGN,
  DRAFTING,
  REWRITING,
  IMAGE_GENERATION,
  FINAL_CHECK,
}

export interface Persona {
  age: string;
  gender: string;
  occupation: string;
  concerns: string[];
  ideals: string[];
  toneOfVoice: string;
  benefits: string[];
}

export interface C3AnalysisResult {
  company: {
    name: string;
    strengths: string[];
    weaknesses: string[];
    uniqueSellingProposition: string;
  };
  competitor: {
    name: string;
    strengths: string[];
    weaknesses: string[];
    strategy: string;
  };
  customer: {
    needs: string[];
    painPoints: string[];
    decisionFactors: string[];
  };
  strategySuggestion: string;
}

export type ArticleFramework = 'AIにおまかせ' | 'PASONAの法則' | 'QUESTフォーミュラ' | 'AIDAの法則' | 'PASONA × QUESTハイブリッド';


export interface ArticleOutline {
  title: string;
  headings: string[];
  flow: string;
  cta: string;
  frameworkUsed: string;
}

export interface UserEpisode {
  challenge: string;
  turningPoint: string;
  result: string;
}

export type ImageStyle = '写実的な写真' | '温かみのあるイラスト' | 'ミニマルな線画' | 'アニメ・マンガ風';

export interface GeneratedImage {
  heading: string;
  prompt: string;
  base64: string | null;
}

export interface AppData {
  c3Analysis?: C3AnalysisResult;
  persona?: Persona;
  themeSuggestions?: string[];
  articleTheme?: string;
  articleFrameworks?: ArticleFramework[];
  articleOutlines?: ArticleOutline[];
  selectedOutline?: ArticleOutline;
  userEpisode?: UserEpisode;
  draftArticle?: string;
  revisedArticle?: string;
  imagePrompts?: { [key: string]: string };
  imageStyle?: ImageStyle;
  generatedImages?: (GeneratedImage | { heading: string; prompt: string; base64: null })[];
  finalChecklist?: string[];
}
