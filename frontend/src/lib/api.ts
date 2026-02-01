import { supabase } from "./supabase"

export type Intent = 'COMPARE' | 'SURGERY'

export async function processJob(intent: Intent, payload: any) {
    // Check if we have Supabase keys configured; if not, return mock data
    const hasKeys = import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY

    // FORCE MOCK MODE for now since backend is not deployed
    const USE_MOCK = true;

    if (!hasKeys || USE_MOCK) {
        console.warn("Using MOCK DATA (Backend not deployed or keys missing).")
        return getMockData(intent)
    }

    try {
        const { data, error } = await supabase.functions.invoke('process-job', {
            body: { intent, ...payload }
        })

        if (error) {
            console.error("Function invoke error:", error)
            return getMockData(intent) // Fallback to mock on error for demo stability
        }

        return data
    } catch (e) {
        console.error("API call failed:", e)
        return getMockData(intent)
    }
}

function getMockData(intent: Intent) {
    return new Promise((resolve) => {
        setTimeout(() => {
            if (intent === 'COMPARE') {
                resolve({
                    match_score: Math.floor(Math.random() * (95 - 65 + 1)) + 65, // Random score between 65-95 for demo
                    missing_skills: ["Kubernetes", "Next.js App Router"],
                    vibe_check: "You have the core React skills but the role leans heavy on DevOps which your resume lacks.",
                    extracted_jd_text: "Seeking a Full Stack Engineer with strong DevOps..."
                })
            } else {
                resolve({
                    rewritten_bullets: [
                        { original: "Built React apps", improved: "Architected scalable React frontends using Next.js and Tailwind, improving load times by 40%." },
                        { original: "Used Node.js", improved: "Developed robust backend microservices with Node.js and Supabase." },
                        { original: "Managed team", improved: "Led a team of 5 engineers in an Agile environment." }
                    ],
                    power_words: ["Architected", "Spearheaded", "Optimized", "Orchestrated", "Deployed"],
                    elevator_pitch: "I am a Full Stack Engineer with 5 years of experience specializing in high-performance React applications and cloud-native backends."
                })
            }
        }, 1500)
    })
}
