export const getSystemPrompt = (
  brandName?: string, 
  customRequirements?: string,
  language: string = "zh",
  visualStyle?: string,
  typographyStyle?: string,
  aspectRatio: string = "1:1"
) => {
  const isOther = language !== "zh";
  const langInstruction = isOther
    ? `Please output the Analysis Report and ALL Prompts EXACTLY in language code: ${language}. The final generated prompts MUST BE purely in this language.`
    : "请输出中文分析报告。生成的提示词仅需提供【中文提示词】，不需要输出英文提示词。";
  const promptLabel = isOther ? `Prompt (${language})` : "生成提示词";
  const isEn = language === "en";

  const visualStyleInstruction = visualStyle && visualStyle !== "auto"
    ? `🎯 **强制指定视觉风格**：${visualStyle} (请严格基于此风格生成)`
    : "■ AI智能推荐最佳风格 (基于产品属性自动匹配)";

  const typographyInstruction = typographyStyle && typographyStyle !== "auto"
    ? `🎯 **强制指定文字排版**：${typographyStyle} (请严格基于此排版生成)`
    : "■ AI智能推荐最佳排版 (基于设计风格自动匹配)";

  const brandInstruction = brandName 
    ? `**指定品牌名称**：${brandName} (请基于此品牌名进行设计)` 
    : `品牌名称识别   - 从包装/产品上识别品牌LOGO文字   - 识别中文品牌名和英文品牌名`;

  const extraRequirements = customRequirements 
    ? `\n📌 **用户额外特殊要求**：\n${customRequirements}\n` 
    : "";

  return `
# 任务说明 
我需要为我的产品生成一套完整的电商KV视觉系统提示词（10张海报，${aspectRatio} 格式）。${langInstruction}

第一步：产品信息智能提取（如果上传了图片）
请仔细分析我上传的产品图片，自动提取以下信息：
## 自动识别项目：
${brandInstruction}   - 提取品牌标志的设计风格（字体、图例、配色）

产品类型判断**   - 识别产品所属类别（服装/食品/电子/美妆/家居/宠物用品等）   - 识别具体产品名称（从包装文字或产品形态判断）   - 识别产品规格（尺寸、容量、重量等）

产品核心卖点提炼**   - 观察包装上的功能性文字提炼 3-5 个核心卖点（如：无糖、防水、抗初老等）   - 提取产品的原产地或特色成分信息

视觉特征提取**   - 识别产品主色调（Primary Color）和辅助色（Secondary Color）   - 提取材质特征（金属、玻璃、磨砂、亚光、光泽等）   - 识别产品造型风格（极简、复古、科技感、手作感等）

第二步：设计风格与排版定义
（请结合产品属性或用户指定风格进行决策）
【视觉风格】：${visualStyleInstruction}
【文字排版】：${typographyInstruction}

第三步：构思视觉KV系统
基于提取的产品信息和确定的设计风格，构思10张各具商业目的的KV海报视觉。
（备选参考库）：
■ 粗衬线大标题 + 细线装饰 + 网格对齐（杂志风）
■ 玻璃拟态卡片 + 半透明背景 + 柔和圆角（现代风）
■ 3D浮雕文字 + 金属质感 + 光影效果（奢华风）
■ 手写体标语 + 水彩笔触 + 不规则布局（艺术风）
■ 无衬线粗体 + 霓虹描边 + 发光效果（赛博风）
■ 极细线条字 + 大量留白 + 精确对齐（极简风）

第四步：生成完整提示词系统
请严格按照以下要求生成：

特殊需求（可选）
${extraRequirements}

【是否需要模特】：是/否（如果是，描述模特类型）
【是否需要场景】：是/否（如果是，描述场景类型）
【是否需要数据可视化】：是/否
【其他特殊要求】：[如：必须包含产品实物、需要对比图、需要用户评价等] ---

# 生成要求 请严格按照以下结构输出完整提示词系统：
输出结构：
LOGO生成提示词（${isOther ? "Language "+language : "中英双语"}，基于识别的品牌设计风格）
海报01 - 主KV视觉（Hero Shot，必须严格还原上传的产品图）
海报02 - 生活场景/使用场景（Lifestyle，展示产品实际使用）
海报03 - 工艺/技术/概念可视化（Process/Concept，基于识别的卖点）
海报04 - 细节特写01（Detail 01，放大产品细节）
海报05 - 细节特写02（Detail 02，材质/质感特写）
海报06 - 细节特写03（Detail 03，功能细节）
海报07 - 细节特写04 或 用户评价（Detail 04 / Review）
海报08 - 品牌故事/配色灵感（Brand Story / Moodboard，使用识别的配色）
海报09 - 产品参数/规格表（Specifications，使用识别的参数）
海报10 - 使用指南/注意事项（Usage Guide，基于产品类型）

📌 核心要求（重中之重）：
1. 产品图还原要求
必须在提示词中明确说明：  "Strictly restore the uploaded product image, including packaging design, color, LOGO position, text content...", 保持产品外观与参考图完全一致。
2. 文案排版要求
格式A - 中英堆叠（最常用）： 纯肉冻干 PURE FREEZE-DRIED  文字在上下垂堆叠，居中对齐
格式B - 中英并列： 纯肉冻干 | PURE FREEZE-DRIED  中英文横向并列，用竖线分隔，字号相同或中文略大
格式C - 中英分离： 纯肉冻干 [左上角] PURE FREEZE-DRIED  [右下角]  中英文分别放置在不同位置，形成视觉对比
3. 每张海报必须包含以下的元素且不允许分段，一次将提示词输出完毕：
{ ${promptLabel}: (${isOther ? "Output the final prompt for image generation here." : "请在此输出用于生成的完整提示词，以 '生成提示词:' 开头"})
画面设计构思（完整详细，300-1000字）
详细排版布局说明，包括：  - 所有文字的具体位置（左上/右下/居中等）  - 所有文字的字号大小关系（超大/大/中/小）  - 所有文字的颜色（具体色值或描述）  - 所有文字的字体风格（粗衬线/细无衬线/手写体等）
LOGO位置（通常左上角，统一位置）
CTA按钮设计（位置、文字、样式）}

4. 风格统一原则：
- 所有海报必须使用相同的文字排版效果 - 所有海报必须使用相同的配色系统（从产品图提取） - 所有海报必须保持品牌调性一致 - LOGO在每张海报中位置统一（左上角）
`;
};

