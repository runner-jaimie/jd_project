import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Label } from "@/components/ui/label"
import { processJob } from "@/lib/api"
import { toast } from "sonner"

export default function JobSubmission() {
    const [jdText, setJdText] = useState("")
    const [loading, setLoading] = useState(false)
    const navigate = useNavigate()

    const handleAnalyze = async () => {
        const resumeText = localStorage.getItem("resume_text")
        if (!resumeText) {
            toast.error("No resume found! Please upload one first.")
            navigate("/")
            return
        }

        if (!jdText.trim()) {
            toast.error("Please enter a job description.")
            return
        }

        setLoading(true)
        try {
            const data = await processJob('COMPARE', { resume_text: resumeText, jd_content: jdText })

            if (data) {
                localStorage.setItem("jd_content", jdText)
                localStorage.setItem("match_results", JSON.stringify(data))
                toast.success("Analysis complete!")
                navigate("/results")
            } else {
                toast.error("Analysis failed. Please try again.")
            }
        } catch (e) {
            console.error(e)
            toast.error("Something went wrong.")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex justify-center items-center">
            <Card className="w-full max-w-3xl">
                <CardHeader>
                    <CardTitle>Step 2: The Target</CardTitle>
                    <CardDescription>
                        Tell us what you're applying for. We'll analyze the "Vibe".
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <Tabs defaultValue="text" className="w-full">
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="text">Paste Text</TabsTrigger>
                            <TabsTrigger value="image" disabled>
                                Upload Screenshot (Coming Soon)
                            </TabsTrigger>
                        </TabsList>
                        <TabsContent value="text" className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label htmlFor="jd">Job Description</Label>
                                <Textarea
                                    id="jd"
                                    placeholder="Paste the job description here..."
                                    className="min-h-[300px]"
                                    value={jdText}
                                    onChange={(e) => setJdText(e.target.value)}
                                />
                            </div>
                        </TabsContent>
                        <TabsContent value="image">
                            <div className="flex items-center justify-center h-[300px] border-2 border-dashed rounded-md bg-muted/50">
                                <p className="text-muted-foreground">Image upload is disabled for this demo.</p>
                            </div>
                        </TabsContent>
                    </Tabs>

                    <Button size="lg" onClick={handleAnalyze} disabled={loading || !jdText.trim()} className="w-full">
                        {loading ? "Analyzing Vibe..." : "Analyze Vibe"}
                    </Button>
                </CardContent>
            </Card>
        </div>
    )
}
