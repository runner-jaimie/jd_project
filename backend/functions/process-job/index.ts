import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { GoogleGenerativeAI } from "npm:@google/generative-ai@^0.1.3"

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const { intent, resume_text, jd_content, jd_image_base64 } = await req.json()

        // apiKey should be set in Supabase secrets
        const genAI = new GoogleGenerativeAI(Deno.env.get('GEMINI_API_KEY') || '')
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })

        if (intent === 'COMPARE') {
            let prompt = `Act as a Technical Recruiter. Compare this Resume against this Job Description (JD). 
      Calculate a Match Score (0-100). 
      Provide a 1-sentence 'Vibe Check' on culture fit. 
      Return ONLY valid JSON in this format: { "match_score": number, "missing_skills": ["skill1", "skill2"], "vibe_check": "string", "extracted_jd_text": "string (summary)" }
      
      RESUME:
      ${resume_text}
      
      JOB DESCRIPTION:
      ${jd_content || "See image input"}
      `

            let result;
            if (jd_image_base64) {
                // Handle image input
                const imagePart = {
                    inlineData: {
                        data: jd_image_base64,
                        mimeType: "image/png" // Assuming png or handle dynamic
                    }
                }
                result = await model.generateContent([prompt, imagePart])
            } else {
                result = await model.generateContent(prompt)
            }

            const responseText = result.response.text()
            // Extract JSON from potential markdown code fencing
            const jsonMatch = responseText.match(/\{[\s\S]*\}/);
            const data = jsonMatch ? JSON.parse(jsonMatch[0]) : { error: "Failed to parse JSON", raw: responseText };

            return new Response(JSON.stringify(data), {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            })
        }

        else if (intent === 'SURGERY') {
            const prompt = `Act as a Professional Resume Writer. 
        Rewrite 3 bullet points from the resume to highlight JD-specific keywords found in the JOB DESCRIPTION.
        Suggest 5 'Power Words' relevant to the JD.
        Write a 2-sentence 'Elevator Pitch' for this specific role.
        Return ONLY valid JSON in this format: { "rewritten_bullets": [{ "original": "string", "improved": "string" }], "power_words": ["word1", "word2"], "elevator_pitch": "string" }
        
        RESUME:
        ${resume_text}
        
        JOB DESCRIPTION:
        ${jd_content}
        `

            const result = await model.generateContent(prompt)
            const responseText = result.response.text()
            const jsonMatch = responseText.match(/\{[\s\S]*\}/);
            const data = jsonMatch ? JSON.parse(jsonMatch[0]) : { error: "Failed to parse JSON", raw: responseText };

            return new Response(JSON.stringify(data), {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            })
        }

        return new Response(JSON.stringify({ error: 'Invalid intent' }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 400,
        })

    } catch (error) {
        return new Response(JSON.stringify({ error: error.message }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 500,
        })
    }
})
