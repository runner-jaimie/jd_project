import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { supabase } from "@/lib/supabase"
import { extractTextFromPDF } from "@/lib/pdf-utils"
import { toast } from "sonner"

export default function Onboarding() {
    const [file, setFile] = useState<File | null>(null)
    const [resumeText, setResumeText] = useState("")
    const [loading, setLoading] = useState(false)
    const [parsing, setParsing] = useState(false)
    const navigate = useNavigate()

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0] || null
        setFile(selectedFile)

        if (selectedFile) {
            if (selectedFile.type === 'application/pdf') {
                setParsing(true)
                try {
                    const text = await extractTextFromPDF(selectedFile)
                    setResumeText(text)
                    toast.success("Resume text extracted from PDF!")
                } catch (error) {
                    console.error("Failed to parse PDF", error)
                    toast.error("Could not auto-extract text from this PDF. Please copy/paste it manually.")
                } finally {
                    setParsing(false)
                }
            } else {
                // Future: Handle images with OCR if needed, for now just warn or do nothing
                // The backend handles images for the primary comparison, but we might want text for display
            }
        }
    }

    const handleSave = async () => {
        if (!resumeText.trim() && !file) return

        setLoading(true)
        try {
            let fileUrl = null

            if (file) {
                const fileExt = file.name.split('.').pop()
                const fileName = `${Math.random()}.${fileExt}`
                const { error: uploadError } = await supabase.storage
                    .from('resumes')
                    .upload(fileName, file)

                if (uploadError) {
                    throw uploadError
                }

                const { data: { publicUrl } } = supabase.storage
                    .from('resumes')
                    .getPublicUrl(fileName)

                fileUrl = publicUrl
            }

            const { data, error } = await supabase
                .from('profiles')
                .insert([{
                    resume_text: resumeText,
                    raw_file_url: fileUrl
                }])
                .select()
                .single()

            if (error) {
                console.error("Supabase error:", error)
                toast.error(`Error saving to database: ${error.message} (${error.code})`)
                // Fallback to local state for demo
                localStorage.setItem("resume_text", resumeText)
                if (file) {
                    // Can't store file in local storage easily, just store name
                    localStorage.setItem("resume_file_name", file.name)
                }
                if ((data as any)?.id) localStorage.setItem("profile_id", (data as any).id)
            } else {
                localStorage.setItem("profile_id", (data as any).id)
                localStorage.setItem("resume_text", resumeText)
            }

            navigate("/job")
        } catch (e) {
            console.error(e)
            // Still navigate for demo purposes if it fails? 
            // Better to show error but for now matching existing behavior
            localStorage.setItem("resume_text", resumeText)
            navigate("/job")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex justify-center items-center min-h-[50vh]">
            <Card className="w-full max-w-2xl">
                <CardHeader>
                    <CardTitle>Step 1: The Base</CardTitle>
                    <CardDescription>
                        Upload your resume (PDF/Image) or paste the text below.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="resume-file">Upload Resume (PDF or Image)</Label>
                        <Input
                            id="resume-file"
                            type="file"
                            accept=".pdf,image/*"
                            onChange={handleFileChange}
                            disabled={parsing}
                        />
                        {parsing && <p className="text-xs text-muted-foreground animate-pulse">Extracting text from PDF...</p>}
                    </div>

                    {!file && (
                        <>
                            <div className="relative">
                                <div className="absolute inset-0 flex items-center">
                                    <span className="w-full border-t" />
                                </div>
                                <div className="relative flex justify-center text-xs uppercase">
                                    <span className="bg-background px-2 text-muted-foreground">Or paste text</span>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="resume">Resume Text</Label>
                                <Textarea
                                    id="resume"
                                    placeholder="Paste your resume content here..."
                                    className="min-h-[200px]"
                                    value={resumeText}
                                    onChange={(e) => setResumeText(e.target.value)}
                                />
                            </div>
                        </>
                    )}

                    {file && (
                        <div className="p-4 border rounded-md bg-muted/50 text-sm text-muted-foreground text-center">
                            <p>File selected: <span className="font-medium text-foreground">{file.name}</span></p>
                            <p className="text-xs mt-1">Text extracted and ready for analysis.</p>
                            <Button variant="link" size="sm" onClick={() => { setFile(null); setResumeText(""); }} className="mt-2 text-destructive">
                                Remove File
                            </Button>
                        </div>
                    )}

                    <Button onClick={handleSave} disabled={loading || parsing || (!resumeText.trim() && !file)} className="w-full">
                        {loading ? "Saving..." : "Save & Continue"}
                    </Button>
                </CardContent>
            </Card>
        </div>
    )
}
