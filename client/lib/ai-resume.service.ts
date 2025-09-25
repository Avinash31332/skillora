import { Resume } from './resume.service';

export interface AIResumeRequest {
  full_name: string;
  headline?: string;
  email?: string;
  phone?: string;
  location?: string;
  summary?: string;
  education?: string;
  skills?: string;
  experience?: string;
  projects?: string;
  achievements?: string;
  certifications?: string;
}

export interface AIResumeResponse {
  full_name: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  summary: string;
  education: Array<{
    school: string;
    degree?: string;
    duration?: string;
    details?: string;
  }>;
  technical_skills: Array<{
    section: string;
    items: string[];
  }>;
  experience: Array<{
    company: string;
    role?: string;
    duration?: string;
    bullets: string[];
  }>;
  projects: Array<{
    name: string;
    description?: string;
    bullets: string[];
  }>;
  achievements: string[];
  certifications: Array<{
    name: string;
    issuer?: string;
    year?: string;
  }>;
}

export async function generateResumeWithAI(input: AIResumeRequest): Promise<AIResumeResponse> {
  const apiKey = localStorage.getItem('gemini_api_key');
  
  if (!apiKey) {
    throw new Error('Gemini API key not found. Please add your API key in settings.');
  }

  const prompt = `
You are a professional resume writer and career consultant. Based on the following information, create a comprehensive, professional resume that follows modern resume best practices.

Input Information:
- Name: ${input.full_name}
- Headline: ${input.headline || 'Not provided'}
- Email: ${input.email || 'Not provided'}
- Phone: ${input.phone || 'Not provided'}
- Location: ${input.location || 'Not provided'}
- Summary: ${input.summary || 'Not provided'}
- Education: ${input.education || 'Not provided'}
- Skills: ${input.skills || 'Not provided'}
- Experience: ${input.experience || 'Not provided'}
- Projects: ${input.projects || 'Not provided'}
- Achievements: ${input.achievements || 'Not provided'}
- Certifications: ${input.certifications || 'Not provided'}

Please generate a professional resume with the following structure:

1. **Professional Summary**: Write a compelling 2-3 sentence summary that highlights the person's key strengths and career objectives.

2. **Education**: Format education entries with proper structure.

3. **Technical Skills**: Organize skills into logical categories (e.g., Programming Languages, Frameworks, Tools, etc.).

4. **Experience**: For each role, create 3-5 bullet points that:
   - Start with action verbs
   - Quantify achievements where possible
   - Focus on impact and results
   - Use industry-standard terminology

5. **Projects**: Format projects with clear descriptions and achievement-focused bullet points.

6. **Achievements**: List notable accomplishments, awards, or recognitions.

7. **Certifications**: Format certifications with proper details.

Guidelines:
- Use professional, industry-standard language
- Make achievements quantifiable where possible
- Ensure consistency in formatting
- Focus on impact and results
- Use action verbs (Developed, Implemented, Led, etc.)
- Keep bullet points concise but impactful
- Ensure the resume is ATS-friendly

Return the response as a valid JSON object with the exact structure specified above.
`;

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 2048,
        }
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Gemini API error: ${errorData.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();
    const generatedText = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!generatedText) {
      throw new Error('No content generated from Gemini API');
    }

    // Extract JSON from the response (in case there's extra text)
    const jsonMatch = generatedText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Invalid JSON response from AI');
    }

    const parsedResume = JSON.parse(jsonMatch[0]);
    return parsedResume as AIResumeResponse;

  } catch (error) {
    console.error('AI Resume Generation Error:', error);
    throw new Error(`Failed to generate resume: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export function saveGeminiApiKey(apiKey: string): void {
  localStorage.setItem('gemini_api_key', apiKey);
}

export function getGeminiApiKey(): string | null {
  return localStorage.getItem('gemini_api_key');
}

export function removeGeminiApiKey(): void {
  localStorage.removeItem('gemini_api_key');
}
