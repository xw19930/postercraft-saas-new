import React, { useState, useEffect } from 'react';
import AdminPanel from "./components/AdminPanel";
import Header from './components/Header';
import ControlPanel from './components/ControlPanel';
import PreviewArea from './components/PreviewArea';
import GalleryModal from './components/GalleryModal';
import ImagePreviewModal from './components/ImagePreviewModal';
import SettingsModal from './components/SettingsModal';
import AuthModal from './components/AuthModal';

import { GeneratedImage, GenerationConfig, AspectRatio, ImageSize, BatchItem } from './types';
import { fetchPublicConfig } from "./utils/configUtils";
import { generateImageContentUnified } from './services/apiService';
import { fileToBase64 } from './utils/imageUtils';
import { useAuth } from "./hooks/useAuth"; 

const App: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [batchQueue, setBatchQueue] = useState<BatchItem[]>([]);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [publicConfig, setPublicConfig] = useState<any>(null);
  
  // 💡 1. 移除了 currentLang 状态，因为我们不再控制网站全局多语言
  
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState<{url: string, title: string} | null>(null);
  const [result, setResult] = useState<GeneratedImage | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { token } = useAuth(); 
  const [showLoginModal, setShowLoginModal] = useState(false);

  const [config, setConfig] = useState<GenerationConfig>({
    aspectRatio: AspectRatio.Square,
    imageSize: ImageSize.TwoK,
    model: 'gemini-3-pro-image-preview',
    brandName: '',
    customRequirements: '',
    language: 'zh', // 💡 修改点：初始化默认语言为中文（因为 currentLang 变量已删）
    visualStyle: 'auto',
    typographyStyle: 'auto',
  });

  useEffect(() => {
    fetchPublicConfig().then(config => setPublicConfig(config));
  }, []);

  useEffect(() => {
    if (!token && window.location.pathname !== "/admin") {
      setShowLoginModal(true);
    } else {
      setShowLoginModal(false);
    }
  }, [token]);

  const getBase64Image = async (): Promise<{data: string | null, mime: string | null}> => {
    if (selectedImage) {
        const base64 = await fileToBase64(selectedImage);
        return { data: base64, mime: selectedImage.type };
    }
    return { data: null, mime: null };
  };

  const handleBatchGenerate = async () => {
    if (batchQueue.length === 0) return;
    setIsGenerating(true);
    setError(null);
    try {
        const { data: base64Image, mime } = await getBase64Image();
        setBatchQueue(prev => prev.map(item => item.status === 'idle' || item.status === 'error' ? { ...item, status: 'pending' } : item));
        
        const itemsToProcess = batchQueue.filter(item => item.status === 'idle' || item.status === 'error');
        const promises = itemsToProcess.map(async (item) => {
            try {
                const imageUrl = await generateImageContentUnified(item.prompt, base64Image, mime, config);
                setBatchQueue(currentQueue => currentQueue.map(i => i.id === item.id ? { ...i, status: 'success', imageUrl } : i));
            } catch (err: any) {
                setBatchQueue(currentQueue => currentQueue.map(i => i.id === item.id ? { ...i, status: 'error', error: err.message } : i));
            }
        });
        await Promise.all(promises);
    } catch (err: any) {
        setError("Generation stopped");
    } finally {
        setIsGenerating(false);
    }
  };

  if (window.location.pathname === "/admin") {
      return <AdminPanel />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* 💡 2. 修改 Header 传参：移除多语言相关属性，传入 contactInfo 和 shopUrl */}
      <Header 
          onOpenSettings={() => setIsSettingsOpen(true)} 
          contactInfo={publicConfig?.contact_info}
          shopUrl={publicConfig?.shop_url}
      />
      {publicConfig?.announcement && (
          <div className="bg-blue-600 text-white text-sm py-2 px-6 text-center font-medium">
             {publicConfig.announcement}
          </div>
      )}
      <main className="flex-1 flex flex-col lg:flex-row gap-6 p-6 max-w-[1600px] mx-auto w-full overflow-hidden">
        <ControlPanel
          prompt={prompt}
          setPrompt={setPrompt}
          batchQueue={batchQueue}
          setBatchQueue={setBatchQueue}
          selectedImage={selectedImage}
          setSelectedImage={setSelectedImage}
          config={config}
          setConfig={setConfig}
          isGenerating={isGenerating}
          onGenerate={() => {}}
          onBatchGenerate={handleBatchGenerate}
          // 💡 3. 新增传参：把后端拉取的多语言列表传给控制面板，用于动态渲染海报文案语言选项
          availableLanguages={publicConfig?.languages || []}
        />
        <PreviewArea 
          singleResult={result} 
          batchQueue={batchQueue}
          isGenerating={isGenerating}
          error={error}
          onOpenGallery={() => setIsGalleryOpen(true)}
          onPreviewImage={(url, title) => setPreviewImage({url, title})}
        />
      </main>
      <GalleryModal 
        isOpen={isGalleryOpen} 
        onClose={() => setIsGalleryOpen(false)}
        batchQueue={batchQueue}
        singleResult={result}
        referenceImage={selectedImage}
      />
      <ImagePreviewModal 
        isOpen={!!previewImage}
        onClose={() => setPreviewImage(null)}
        imageUrl={previewImage?.url || ''}
        title={previewImage?.title || ''}
      />
      <SettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
      {showLoginModal && (
        <AuthModal 
          onClose={() => setShowLoginModal(false)} 
          onSuccess={() => setShowLoginModal(false)} 
        />
      )}
    </div>
  );
};

export default App;