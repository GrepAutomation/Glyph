import { GoogleGenAI, Part, Type } from "@google/genai";
// FIX: Imported `AssetKind` to resolve type errors related to asset generation.
import { BrandBrief, LogoStudy, BrandKit, Asset, AssetKind, LockToken, Palette, TypographyGuide } from '../types';
import { Preset, logoPresets } from "../lib/presets";

// This service now runs exclusively on the server-side, called by API routes.
// It contains the core logic for interacting with the Google GenAI SDK.

class GeminiService {
  private ai: GoogleGenAI | null = null;
  private isMock: boolean = true;
  private imageModel = 'gemini-2.5-flash-image-preview';
  private illustrationModel = 'imagen-4.0-generate-001';
  private textModel = 'gemini-2.5-flash';

  constructor() {
    if (process.env.API_KEY) {
      this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      this.isMock = false;
      console.log("GeminiService initialized in LIVE mode.");
    } else {
      console.warn("API_KEY environment variable not found. GeminiService will use mock data.");
      this.isMock = true;
    }
  }

  // --- Helper Methods ---

  private toDataUrl = (base64: string, mimeType: string = 'image/png'): string => `data:${mimeType};base64,${base64}`;

  private async generateImage(promptParts: Part[], width: number, height: number): Promise<string> {
    if (this.isMock) {
        return `https://picsum.photos/seed/${Math.random()}/${width}/${height}`;
    }
    if (!this.ai) throw new Error("Gemini AI not initialized.");

    const textPartIndex = promptParts.findIndex(p => 'text' in p);
    if (textPartIndex !== -1) {
        (promptParts[textPartIndex] as {text: string}).text += ` The image dimensions MUST be ${width}x${height} pixels.`;
    }

    try {
        const response = await this.ai.models.generateContent({
            model: this.imageModel,
            contents: { parts: promptParts }
        });

        const imagePart = response.candidates?.[0]?.content.parts.find(part => part.inlineData);
        if (!imagePart?.inlineData?.data) {
            console.error("Image generation failed. Response:", JSON.stringify(response, null, 2));
            throw new Error('Image generation failed to return image data.');
        }
        return this.toDataUrl(imagePart.inlineData.data, imagePart.inlineData.mimeType);
    } catch(e) {
        console.error("Error during Gemini image generation:", e);
        // Fallback to placeholder on error
        return `https://picsum.photos/seed/error/${width}/${height}`;
    }
  }
  
  private async generateIllustration(prompt: string, width: number, height: number): Promise<string> {
    if (this.isMock) {
        return `https://picsum.photos/seed/${Math.random()}/${width}/${height}`;
    }
    if (!this.ai) throw new Error("Gemini AI not initialized.");

    // The 'imagen...' models use aspectRatio instead of pixel dimensions.
    // For this app, illustrations are 1024x1024, which is a 1:1 ratio.
    const aspectRatio: '1:1' | '3:4' | '4:3' | '9:16' | '16:9' = '1:1';

    try {
        const response = await this.ai.models.generateImages({
            model: this.illustrationModel,
            prompt: prompt,
            config: {
              numberOfImages: 1,
              outputMimeType: 'image/png',
              aspectRatio: aspectRatio,
            },
        });

        if (!response.generatedImages || response.generatedImages.length === 0 || !response.generatedImages[0].image?.imageBytes) {
            console.error("Illustration generation failed. Response:", JSON.stringify(response, null, 2));
            throw new Error('Illustration generation failed to return image data.');
        }

        const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
        return this.toDataUrl(base64ImageBytes, 'image/png');
    } catch(e) {
        console.error("Error during Gemini illustration generation:", e);
        // Fallback to placeholder on error
        return `https://picsum.photos/seed/error/${width}/${height}`;
    }
  }

  private async getStructuredData<T>(promptParts: Part[], schema: any): Promise<T> {
     if (this.isMock) {
        return {
          palette: { primary: ['#2B2D42', '#8D99AE', '#EDF2F4', '#EF233C', '#D90429'], secondary: ['#FFC300', '#900C3F', '#581845'] },
          typography: { heading: 'Montserrat', body: 'Lato' }
        } as T;
    }
    if (!this.ai) throw new Error("Gemini AI not initialized.");

    try {
        const response = await this.ai.models.generateContent({
            model: this.textModel,
            contents: { parts: promptParts },
            config: {
                responseMimeType: "application/json",
                responseSchema: schema,
            }
        });
        const jsonText = response.text.trim();
        return JSON.parse(jsonText) as T;
    } catch(e) {
        console.error("Error during Gemini structured data generation:", e);
        throw new Error("Failed to get structured data from model.");
    }
  }

  private async generateStyleTile(brief: BrandBrief): Promise<Part> {
      if (!this.ai) throw new Error("Gemini AI not initialized.");
      
      const prompt = `Create a cohesive 1024x1024 brand "style tile". 
      The brand is for: "${brief.niche}".
      The desired aesthetic is: ${brief.adjectives.join(', ')}.
      Incorporate a primary color palette (~5 colors) and a secondary palette (~3 colors).
      Include textures, patterns, and motifs that fit the aesthetic.
      DO NOT include any brand name, text, or letters. This is a purely visual style reference.`;

      const response = await this.ai.models.generateContent({
          model: this.imageModel,
          contents: { parts: [{ text: prompt }] }
      });
      
      const imagePart = response.candidates?.[0]?.content.parts.find(part => part.inlineData);
      if (!imagePart?.inlineData) {
        throw new Error('Style tile generation failed.');
      }
      return { inlineData: imagePart.inlineData };
  }

  // --- Public Service Methods ---

  async generateStudies(brief: BrandBrief, presets: Preset[]): Promise<LogoStudy[]> {
    if (this.isMock) {
        return presets.map(p => ({ presetId: p.id, presetName: p.name, wordmarkUrl: `https://picsum.photos/seed/${p.id}/1024/768`, monogramUrl: `https://picsum.photos/seed/${p.id}m/512/512` }));
    }

    const studiesPromises = presets.map(async (preset) => {
      const wordmarkPrompt = `Generate a high-resolution wordmark with a transparent background.\nBrand Name: "${brief.name.toUpperCase()}"\nTagline: "${brief.tagline || ''}"\nPreset Style (${preset.name}): ${preset.style}\nConstraints: ${preset.constraints}\nColor Palette Hints: ${preset.palette.join(', ')}\nAesthetic: ${brief.adjectives.join(', ')} for a ${brief.niche}.`;
      
      const monogramPrompt = `Generate a high-resolution monogram logo with a transparent background.\nThe monogram is for the brand "${brief.name}".\nPreset Style (${preset.name}): ${preset.style}\nConstraints: ${preset.constraints}\nColor Palette Hints: ${preset.palette.join(', ')}\nAesthetic: ${brief.adjectives.join(', ')} for a ${brief.niche}.\nEnsure the design is simple, iconic, and versatile.`;

      const [wordmarkUrl, monogramUrl] = await Promise.all([
        this.generateImage([{ text: wordmarkPrompt }], 1024, 768),
        this.generateImage([{ text: monogramPrompt }], 512, 512),
      ]);

      return { presetId: preset.id, presetName: preset.name, wordmarkUrl, monogramUrl };
    });

    return Promise.all(studiesPromises);
  }

  async generateFullBrandKit(brief: BrandBrief, selectedPresets: string[], projectId: string): Promise<BrandKit> {
    if (this.isMock) {
        // Fallback to previous mock logic if in mock mode
        const seed = brief.name.replace(/\s/g, '');
        return {
            projectId, name: brief.name, tagline: brief.tagline,
            palette: { primary: ['#0A0F14', '#1C2329', '#EDEAE2', '#C89F5A', '#4CC3D7'], secondary: ['#283845', '#3C6E71', '#B1A296'] },
            typography: { heading: 'Clash Display', body: 'Inter' },
            assets: [
              ...selectedPresets.map(pId => ({ kind: 'logo' as const, url: `https://picsum.photos/seed/${seed}logo${pId}/1024/1024`, width: 1024, height: 1024, name: `${logoPresets[pId].name} Logo`, presetId: pId, presetName: logoPresets[pId].name })),
              { kind: 'avatar', url: `https://picsum.photos/seed/${seed}av1/512/512`, width: 512, height: 512 },
              { kind: 'banner', url: `https://picsum.photos/seed/${seed}bX/1500/500`, width: 1500, height: 500, name: 'X/Twitter Banner' },
              ...Array.from({ length: 5 }, (_, i) => ({ kind: 'illustration' as const, url: `https://picsum.photos/seed/${seed}ill${i}/1024/1024`, width: 1024, height: 1024, name: `Template ${i + 1}` })),
            ],
        };
    }
    
    // 1. Generate Style Tile
    const styleTilePart = await this.generateStyleTile(brief);
    const styleTileAsset: Asset = {
        kind: 'styleTile', url: this.toDataUrl(styleTilePart.inlineData!.data, styleTilePart.inlineData!.mimeType),
        width: 1024, height: 1024,
    };
    
    // 2. Extract metadata from Style Tile to inform subsequent generation steps
    const metadataSchema = {
      type: Type.OBJECT,
      properties: {
        palette: { type: Type.OBJECT, properties: { primary: { type: Type.ARRAY, items: { type: Type.STRING } }, secondary: { type: Type.ARRAY, items: { type: Type.STRING } } } },
        typography: { type: Type.OBJECT, properties: { heading: { type: Type.STRING }, body: { type: Type.STRING } } }
      }, required: ['palette', 'typography']
    };
    const metadataPrompt = `Analyze the provided style tile. Extract the 5 primary and 3 secondary colors as hex codes. Suggest a heading and body font pair that matches the aesthetic. Return a JSON object with keys 'palette' ({primary:[], secondary:[]}) and 'typography' ({heading:"", body:""}).`;
    const { palette, typography } = await this.getStructuredData<{ palette: Palette, typography: TypographyGuide }>([styleTilePart, { text: metadataPrompt }], metadataSchema);

    // 3. Generate assets guided by the Style Tile (logos, avatars, banners)
    const logoAssets = await Promise.all(selectedPresets.map(async (presetId) => {
        const preset = logoPresets[presetId];
        const prompt = `Generate a high-resolution logo and wordmark with a transparent background, guided by the provided style tile.\nBrand Name: "${brief.name.toUpperCase()}"\nTagline: "${brief.tagline || ''}"\nPreset Style (${preset.name}): ${preset.style}\nConstraints: ${preset.constraints}\nEnsure the final design is cohesive with the style tile's aesthetic, color, and texture.`;
        const url = await this.generateImage([styleTilePart, { text: prompt }], 1024, 1024);
        return { kind: 'logo' as const, url, width: 1024, height: 1024, name: `${preset.name} Logo`, presetId: preset.id, presetName: preset.name };
    }));

    const otherAssetPrompts = [
        { prompt: `Generate a profile avatar (1024x1024). It must be visually consistent with the provided style tile. It can be an abstract representation or a monogram derived from "${brief.name}".`, kind: 'avatar' as const, w: 512, h: 512, name: 'Avatar 1' },
        { prompt: `Generate a second, alternative profile avatar (1024x1024), visually consistent with the provided style tile. Explore a different concept.`, kind: 'avatar' as const, w: 512, h: 512, name: 'Avatar 2' },
        { prompt: `Generate a banner for X/Twitter (1500x500). It must be visually consistent with the provided style tile. Include ample negative space for text overlays. DO NOT include any text.`, kind: 'banner' as const, w: 1500, h: 500, name: 'X/Twitter Banner' },
        { prompt: `Generate a banner for LinkedIn (1584x396). It must be visually consistent with the provided style tile. Ensure the design is professional and includes negative space. DO NOT include any text.`, kind: 'banner' as const, w: 1584, h: 396, name: 'LinkedIn Banner' },
    ];
    
    const otherAssets = await Promise.all(otherAssetPrompts.map(async p => ({
        kind: p.kind as AssetKind, url: await this.generateImage([styleTilePart, { text: p.prompt }], p.w, p.h),
        width: p.w, height: p.h, name: p.name
    })));

    // 4. Generate diverse illustrations using text prompts derived from brand brief and extracted palette
    const styleDescription = `An illustration for a brand focused on "${brief.niche}". The visual style is ${brief.adjectives.join(', ')}. Use a color palette centered around these primary colors: ${palette.primary.join(', ')}, with accents from: ${palette.secondary.join(', ')}. The final image should be clean, high-quality, and suitable for marketing materials.`;
    
    const illustrationPrompts = [
        { prompt: `A minimalist, abstract background graphic perfect for a website hero section. ${styleDescription}`, name: 'Abstract Hero Background' },
        { prompt: `A set of 3-4 simple, flat vector icons representing key concepts of the brand, arranged artistically. ${styleDescription}`, name: 'Brand Icon Set' },
        { prompt: `A detailed spot illustration showcasing a core theme of the brand. For example, for a technology company, it could be a stylized circuit board pattern. ${styleDescription}`, name: 'Thematic Spot Illustration' },
        { prompt: `A seamless, tileable pattern using geometric shapes and brand motifs. ${styleDescription}`, name: 'Branded Pattern' },
        { prompt: `A conceptual artwork for a blog post header or social media announcement. It should feel optimistic and have some negative space for text. ${styleDescription}`, name: 'Conceptual Artwork' }
    ];

    const illustrationAssets = await Promise.all(illustrationPrompts.map(async p => {
      const url = await this.generateIllustration(p.prompt, 1024, 1024);
      return {
          kind: 'illustration' as const,
          url,
          width: 1024, height: 1024, name: p.name
      };
    }));

    // 5. Combine and return all assets
    return { projectId, name: brief.name, tagline: brief.tagline, palette, typography, assets: [styleTileAsset, ...logoAssets, ...otherAssets, ...illustrationAssets] };
  }

  async refineKit(kit: BrandKit, message: string, locks: LockToken[]): Promise<{ updatedKit: BrandKit, updatedAssets: Asset[] }> {
    if (this.isMock) {
        const updatedKit = JSON.parse(JSON.stringify(kit));
        if (!locks.includes('logo')) updatedKit.assets.filter((a: Asset) => a.kind === 'logo').forEach((a: Asset) => a.url = `https://picsum.photos/seed/r${Date.now()}/${a.width}/${a.height}`);
        return { updatedKit, updatedAssets: updatedKit.assets.filter((a:Asset) => a.kind === 'logo') };
    }
    
    const updatedKit = JSON.parse(JSON.stringify(kit));
    const styleTileAsset = kit.assets.find(a => a.kind === 'styleTile');
    if (!styleTileAsset) throw new Error("Could not find style tile for refinement.");
    
    const styleTilePart: Part = { inlineData: { mimeType: 'image/png', data: styleTileAsset.url.split(',')[1] } };

    if (!locks.includes('palette')) {
        const schema = { type: Type.OBJECT, properties: { primary: { type: Type.ARRAY, items: { type: Type.STRING } }, secondary: { type: Type.ARRAY, items: { type: Type.STRING } } } };
        const prompt = `User wants to refine the color palette: "${message}". Analyze the style tile and generate a new palette of 5 primary and 3 secondary hex colors reflecting this. Return a JSON object: {primary:[], secondary:[]}.`;
        updatedKit.palette = await this.getStructuredData<Palette>([styleTilePart, { text: prompt }], { type: Type.OBJECT, properties: {palette: schema}, required: ['palette']}).then((r: any) => r.palette);
    }
    
    const assetsToRegen = updatedKit.assets.filter((a: Asset) => 
        (a.kind === 'logo' && !locks.includes('logo')) ||
        (['illustration', 'banner', 'avatar'].includes(a.kind) && !locks.includes('texture'))
    );
    
    const updatedAssets = await Promise.all(assetsToRegen.map(async (asset: Asset) => {
        const refinePrompt = `Refine the existing asset ("${asset.name || asset.kind}") based on the provided style tile and this user feedback: "${message}". Ensure the new design remains cohesive with the style tile.`;
        asset.url = await this.generateImage([styleTilePart, { text: refinePrompt }], asset.width, asset.height);
        return asset;
    }));

    return { updatedKit, updatedAssets };
  }
}

export const geminiService = new GeminiService();