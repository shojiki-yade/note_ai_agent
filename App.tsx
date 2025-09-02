import React, { useState, useCallback } from 'react';
import { WorkflowStep, AppData, ArticleOutline, UserEpisode, ImageStyle, C3AnalysisResult, ArticleFramework, GeneratedImage } from './types';
import Header from './components/Header';
import WorkflowStepper from './components/WorkflowStepper';
import Step1_3CAnalysis from './components/steps/Step1_3CAnalysis';
import Step2_ReaderInsights from './components/steps/Step2_ReaderInsights';
import Step3_OutlineDesign from './components/steps/Step3_OutlineDesign';
import Step4_Drafting from './components/steps/Step4_Drafting';
import Step5_Rewriting from './components/steps/Step5_Rewriting';
import Step6_ImageGeneration from './components/steps/Step6_ImageGeneration';
import Step7_FinalCheck from './components/steps/Step7_FinalCheck';
import { 
  perform3CAnalysis,
  generatePersona, 
  refinePersona,
  generateThemeSuggestions,
  generateOutlines,
  refineOutlines,
  generateDraftArticle, 
  refineDraftArticle,
  rewriteArticle, 
  generateImagePrompts,
  generateImage,
  generateFinalChecklist
} from './services/geminiService';

const App: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<WorkflowStep>(WorkflowStep.C3_ANALYSIS);
  const [appData, setAppData] = useState<AppData>({});
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleStartOver = () => {
    setCurrentStep(WorkflowStep.C3_ANALYSIS);
    setAppData({});
    setIsLoading(false);
    setError(null);
  };
  
  const handle3CAnalysisSubmit = useCallback(async (inputs: { company: string; competitors: string[]; customer: string }) => {
    setIsLoading(true);
    setLoadingMessage('3C戦略分析を実行中です...');
    setError(null);
    try {
      const analysisResult = await perform3CAnalysis(inputs.company, inputs.competitors, inputs.customer);
      setAppData({ c3Analysis: analysisResult });
      setCurrentStep(WorkflowStep.READER_INSIGHTS);
    } catch (err) {
      setError('3C分析中にエラーが発生しました。もう一度お試しください。');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleGeneratePersona = useCallback(async () => {
    if (!appData.c3Analysis) {
      setError('3C分析の結果がありません。');
      return;
    }
    setIsLoading(true);
    setLoadingMessage('読者ペルソナを生成中です...');
    setError(null);
    try {
      const personaResult = await generatePersona(appData.c3Analysis);
      setAppData(prev => ({ ...prev, persona: personaResult }));
    } catch (err) {
      setError('ペルソナ生成中にエラーが発生しました。もう一度お試しください。');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [appData.c3Analysis]);

  const handleRefinePersona = useCallback(async (refinementRequest: string) => {
    if (!appData.c3Analysis || !appData.persona) {
      setError('分析結果または現在のペルソナがありません。');
      return;
    }
    setIsLoading(true);
    setLoadingMessage('ペルソナを再生成中です...');
    setError(null);
    try {
      const refinedPersona = await refinePersona(appData.c3Analysis, appData.persona, refinementRequest);
      setAppData(prev => ({ ...prev, persona: refinedPersona }));
    } catch (err) {
      setError('ペルソナの再生成中にエラーが発生しました。');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [appData.c3Analysis, appData.persona]);

  const handleGenerateThemeSuggestions = useCallback(async () => {
    if (!appData.c3Analysis) {
      setError('テーマ候補を生成するための3C分析データがありません。');
      return;
    }
    setIsLoading(true);
    setLoadingMessage('記事テーマの候補を生成中です...');
    setError(null);
    try {
      const suggestions = await generateThemeSuggestions(appData.c3Analysis);
      setAppData(prev => ({ ...prev, themeSuggestions: suggestions }));
      setCurrentStep(WorkflowStep.OUTLINE_DESIGN);
    } catch (err) {
      setError('テーマ候補の生成中にエラーが発生しました。');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [appData.c3Analysis]);


  const handleGenerateOutlines = useCallback(async (theme: string, frameworks: ArticleFramework[]) => {
    if (!appData.persona) {
      setError('読者ペルソナがありません。');
      return;
    }
    setIsLoading(true);
    setLoadingMessage('構成案を5つ作成中です...');
    setError(null);
    try {
      const outlines = await generateOutlines(appData.persona, theme, frameworks);
      setAppData(prev => ({ ...prev, articleTheme: theme, articleFrameworks: frameworks, articleOutlines: outlines }));
    } catch (err) {
      setError('構成案の生成中にエラーが発生しました。');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [appData.persona]);

  const handleRefineOutlines = useCallback(async (refinementRequest: string) => {
    if (!appData.persona || !appData.articleTheme || !appData.articleOutlines || !appData.articleFrameworks) {
      setError('構成案の再生成に必要な情報がありません。');
      return;
    }
    setIsLoading(true);
    setLoadingMessage('フィードバックを元に構成案を再生成中です...');
    setError(null);
    try {
        const refinedOutlines = await refineOutlines(
            appData.persona,
            appData.articleTheme,
            appData.articleFrameworks,
            appData.articleOutlines,
            refinementRequest
        );
        setAppData(prev => ({ ...prev, articleOutlines: refinedOutlines }));
    } catch (err) {
        setError('構成案の再生成中にエラーが発生しました。');
        console.error(err);
    } finally {
        setIsLoading(false);
    }
  }, [appData.persona, appData.articleTheme, appData.articleFrameworks, appData.articleOutlines]);


  const handleSelectOutline = useCallback((outline: ArticleOutline) => {
    setAppData(prev => ({ ...prev, selectedOutline: outline }));
    setCurrentStep(WorkflowStep.DRAFTING);
  }, []);

  const handleGenerateDraft = useCallback(async (episode?: UserEpisode) => {
    if (!appData.persona || !appData.selectedOutline) {
      setError('ペルソナまたは構成案が選択されていません。');
      return;
    }
    setIsLoading(true);
    setLoadingMessage('記事のドラフトを作成中です...');
    setError(null);
    try {
      const draft = await generateDraftArticle(appData.persona, appData.selectedOutline, episode);
      setAppData(prev => ({ ...prev, draftArticle: draft, userEpisode: episode }));
    } catch (err) {
      setError('ドラフト作成中にエラーが発生しました。');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [appData.persona, appData.selectedOutline]);

  const handleRefineDraft = useCallback(async (refinementRequest: string) => {
    if (!appData.persona || !appData.selectedOutline || !appData.draftArticle) {
      setError('ドラフトの修正に必要な情報がありません。');
      return;
    }
    setIsLoading(true);
    setLoadingMessage('AIがドラフトを修正中です...');
    setError(null);
    try {
      const refinedDraft = await refineDraftArticle(
        appData.draftArticle,
        appData.persona,
        appData.selectedOutline,
        refinementRequest
      );
      setAppData(prev => ({ ...prev, draftArticle: refinedDraft }));
    } catch (err) {
      setError('ドラフトの修正中にエラーが発生しました。');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [appData.persona, appData.selectedOutline, appData.draftArticle]);

  const handleUpdateDraft = useCallback((newDraft: string) => {
    setAppData(prev => ({ ...prev, draftArticle: newDraft }));
  }, []);


  const handleRewriteArticle = useCallback(async () => {
    if (!appData.draftArticle) {
      setError('リライト対象のドラフトがありません。');
      return;
    }
    setIsLoading(true);
    setLoadingMessage('記事をリライトし、信頼性を補強中です...');
    setError(null);
    try {
      const revised = await rewriteArticle(appData.draftArticle);
      setAppData(prev => ({ ...prev, revisedArticle: revised }));
    } catch (err) {
      setError('リライト中にエラーが発生しました。');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [appData.draftArticle]);

  const handleGenerateImagePrompts = useCallback(async (style: ImageStyle) => {
    const article = appData.revisedArticle || appData.draftArticle;
    if (!article) {
      setError('画像プロンプトを生成するための記事がありません。');
      return;
    }
    setIsLoading(true);
    setLoadingMessage('各章に最適な画像アイデアを生成中です...');
    setError(null);
    try {
      const prompts = await generateImagePrompts(article, style);
      setAppData(prev => ({ ...prev, imageStyle: style, imagePrompts: prompts }));
    } catch (err) {
      setError('画像プロンプトの生成中にエラーが発生しました。');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [appData.revisedArticle, appData.draftArticle]);
  
  const handleGenerateImages = useCallback(async () => {
    if (!appData.imagePrompts) {
      setError('画像プロンプトがありません。');
      return;
    }
    setIsLoading(true);
    setLoadingMessage('画像を生成中です... (これには数分かかることがあります)');
    setError(null);
    try {
      const imagePromises = Object.entries(appData.imagePrompts).map(async ([heading, prompt]) => {
        const base64 = await generateImage(prompt);
        return { heading, prompt, base64 };
      });
      const images = await Promise.all(imagePromises);
      const successfulImages = images.filter(img => img.base64 !== null) as GeneratedImage[];

      if (successfulImages.length < images.length) {
          const failedCount = images.length - successfulImages.length;
          setError(`${failedCount}点の画像の生成に失敗しました。セーフティポリシーに違反した可能性があります。`);
      }
      
      setAppData(prev => ({ ...prev, generatedImages: images }));

    } catch (err) {
        if (err instanceof Error) {
            setError(`画像の生成中にエラーが発生しました: ${err.message}`);
        } else {
            setError('画像の生成中に不明なエラーが発生しました。');
        }
        console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [appData.imagePrompts]);

  const handleDeleteImage = useCallback((headingToDelete: string) => {
    setAppData(prev => ({
      ...prev,
      generatedImages: prev.generatedImages?.filter(image => image.heading !== headingToDelete)
    }));
  }, []);

  const handleGenerateFinalChecklist = useCallback(async () => {
    const article = appData.revisedArticle || appData.draftArticle;
    if (!article) {
      setError('最終チェックを行うための記事がありません。');
      return;
    }
    setIsLoading(true);
    setLoadingMessage('編集長による最終チェックを行っています...');
    setError(null);
    try {
      const checklist = await generateFinalChecklist(article);
      setAppData(prev => ({ ...prev, finalChecklist: checklist }));
    } catch (err) {
      setError('最終チェックリストの生成中にエラーが発生しました。');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [appData.revisedArticle, appData.draftArticle]);

  const goToNextStep = () => {
    if (currentStep < WorkflowStep.FINAL_CHECK) {
      setCurrentStep(currentStep + 1);
    }
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case WorkflowStep.C3_ANALYSIS:
        return <Step1_3CAnalysis onSubmit={handle3CAnalysisSubmit} isLoading={isLoading} />;
      case WorkflowStep.READER_INSIGHTS:
        return <Step2_ReaderInsights onGenerate={handleGeneratePersona} onRefine={handleRefinePersona} persona={appData.persona} isLoading={isLoading} onNextStep={handleGenerateThemeSuggestions} c3Analysis={appData.c3Analysis} />;
      case WorkflowStep.OUTLINE_DESIGN:
        return <Step3_OutlineDesign onGenerate={handleGenerateOutlines} onRefine={handleRefineOutlines} onSelect={handleSelectOutline} outlines={appData.articleOutlines} themeSuggestions={appData.themeSuggestions} isLoading={isLoading} />;
      case WorkflowStep.DRAFTING:
        return <Step4_Drafting onGenerate={handleGenerateDraft} onRefine={handleRefineDraft} onUpdate={handleUpdateDraft} draftArticle={appData.draftArticle} isLoading={isLoading} onNextStep={goToNextStep} />;
      case WorkflowStep.REWRITING:
        return <Step5_Rewriting onGenerate={handleRewriteArticle} originalArticle={appData.draftArticle} revisedArticle={appData.revisedArticle} isLoading={isLoading} onNextStep={goToNextStep} />;
      case WorkflowStep.IMAGE_GENERATION:
        return <Step6_ImageGeneration onGeneratePrompts={handleGenerateImagePrompts} onGenerateImages={handleGenerateImages} onDeleteImage={handleDeleteImage} appData={appData} isLoading={isLoading} onNextStep={goToNextStep} />;
      case WorkflowStep.FINAL_CHECK:
        return <Step7_FinalCheck onGenerate={handleGenerateFinalChecklist} appData={appData} isLoading={isLoading} onStartOver={handleStartOver} />;
      default:
        return (
          <div className="text-center p-8 bg-white rounded-lg shadow-md">
            <h2 className="text-2xl font-bold mb-4">エラー</h2>
            <p>不明なステップです。最初からやり直してください。</p>
            <button onClick={handleStartOver} className="mt-4 px-4 py-2 bg-teal-500 text-white rounded-md hover:bg-teal-600">最初からやり直す</button>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      <Header />
      <main className="container mx-auto p-4 md:p-8">
        <WorkflowStepper currentStep={currentStep} />
        {error && (
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6 rounded-md shadow-sm" role="alert">
            <p className="font-bold">エラー</p>
            <p>{error}</p>
          </div>
        )}
        <div className="mt-8">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center text-center p-8 bg-white rounded-xl shadow-lg border border-gray-200">
                <svg className="animate-spin h-10 w-10 text-teal-500 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              <p className="mt-4 text-lg font-semibold text-gray-700">{loadingMessage}</p>
              <p className="text-gray-500">AIが処理を実行中です。少々お待ちください...</p>
            </div>
          ) : renderCurrentStep() }
        </div>
      </main>
    </div>
  );
};

export default App;
