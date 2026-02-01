import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { processJob } from "@/lib/api"
import { toast } from "sonner"
import { Copy, Check, ArrowRight, RotateCcw } from "lucide-react"

export default function Results() {
    const [results, setResults] = useState<any>(null)
    const [surgeryResults, setSurgeryResults] = useState<any>(null)
    const [loadingSurgery, setLoadingSurgery] = useState(false)
    const [copiedIndex, setCopiedIndex] = useState<number | null>(null)
    const navigate = useNavigate()

    useEffect(() => {
        const data = localStorage.getItem("match_results")
        if (data) {
            setResults(JSON.parse(data))
        } else {
            navigate("/")
        }
    }, [navigate])

    const handleSurgery = async () => {
        setLoadingSurgery(true)
        const resumeText = localStorage.getItem("resume_text")
        const jdText = localStorage.getItem("jd_content")

        try {
            const data = await processJob('SURGERY', { resume_text: resumeText, jd_content: jdText })
            if (data) {
                setSurgeryResults(data)
                toast.success("Surgery performed successfully!")
            } else {
                toast.error("Surgery failed.")
            }
        } catch (e) {
            console.error(e)
            toast.error("Error performing surgery")
        } finally {
            setLoadingSurgery(false)
        }
    }

    const copyToClipboard = (text: string, index: number) => {
        navigator.clipboard.writeText(text)
        setCopiedIndex(index)
        setTimeout(() => setCopiedIndex(null), 2000)
        toast.success("Copied to clipboard")
    }

    if (!results) return <div className="p-8"><Skeleton className="h-[200px] w-full" /></div>

    return (
        <div className="space-y-8 pb-12">
            {/* Vibe Check Section */}
            <div className="grid gap-6 md:grid-cols-2">
                {/* Match Score */}
                <Card className="flex flex-col items-center justify-center p-6 text-center">
                    <CardHeader>
                        <CardTitle className="text-muted-foreground">Match Potential</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="relative flex items-center justify-center w-40 h-40">
                            <svg className="w-full h-full transform -rotate-90">
                                <circle
                                    cx="80"
                                    cy="80"
                                    r="70"
                                    stroke="currentColor"
                                    strokeWidth="10"
                                    fill="transparent"
                                    className="text-muted/20"
                                />
                                <circle
                                    cx="80"
                                    cy="80"
                                    r="70"
                                    stroke="currentColor"
                                    strokeWidth="12"
                                    fill="transparent"
                                    strokeDasharray={440}
                                    strokeDashoffset={440 - (440 * results.match_score) / 100}
                                    className={`text-primary transition-all duration-1000 ease-out`}
                                    strokeLinecap="round"
                                />
                            </svg>
                            <span className="absolute text-4xl font-bold">{results.match_score}%</span>
                        </div>
                    </CardContent>
                </Card>

                {/* Vibe Feedback */}
                <Card>
                    <CardHeader>
                        <CardTitle>The Vibe Check</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <p className="text-lg font-medium leading-relaxed">{results.vibe_check}</p>

                        <div className="space-y-2">
                            <h4 className="text-sm font-semibold text-muted-foreground">Missing Skills detected:</h4>
                            <div className="flex flex-wrap gap-2">
                                {results.missing_skills?.map((skill: string) => (
                                    <Badge key={skill} variant="destructive">{skill}</Badge>
                                ))}
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="flex justify-center gap-4">
                <Button variant="outline" onClick={() => navigate("/job")}>
                    <RotateCcw className="mr-2 h-4 w-4" /> Try different JD
                </Button>
                <Button
                    size="lg"
                    onClick={handleSurgery}
                    disabled={loadingSurgery || surgeryResults}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/30"
                >
                    {loadingSurgery ? "Performing Surgery..." : "Perform Resume Surgery"}
                    {!loadingSurgery && <ArrowRight className="ml-2 h-4 w-4" />}
                </Button>
            </div>

            {/* Surgery Results */}
            {surgeryResults && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
                    <h3 className="text-2xl font-bold text-center">Your Optimized Assets</h3>

                    <div className="grid gap-6 md:grid-cols-2">
                        {/* Elevator Pitch */}
                        <Card className="md:col-span-2 border-primary/20 bg-primary/5">
                            <CardHeader>
                                <CardTitle>Elevator Pitch</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-start gap-4">
                                    <p className="italic text-lg">{surgeryResults.elevator_pitch}</p>
                                    <Button variant="ghost" size="icon" onClick={() => copyToClipboard(surgeryResults.elevator_pitch, 999)}>
                                        {copiedIndex === 999 ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Power Words */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Power Words to Use</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="flex flex-wrap gap-2">
                                    {surgeryResults.power_words?.map((word: string) => (
                                        <Badge key={word} variant="secondary" className="px-3 py-1 text-sm">{word}</Badge>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Bullet Points */}
                        <Card className="md:col-span-2">
                            <CardHeader>
                                <CardTitle>Rewritten Bullet Points</CardTitle>
                                <CardDescription>Optimized for keywords and impact.</CardDescription>
                            </CardHeader>
                            <CardContent className="grid gap-4">
                                {surgeryResults.rewritten_bullets?.map((item: any, idx: number) => (
                                    <div key={idx} className="grid md:grid-cols-2 gap-4 border p-4 rounded-lg bg-muted/20">
                                        <div className="space-y-1">
                                            <span className="text-xs font-semibold text-muted-foreground uppercase">Original</span>
                                            <p className="text-sm text-muted-foreground">{item.original}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <div className="flex justify-between items-center">
                                                <span className="text-xs font-semibold text-primary uppercase">Optimized</span>
                                                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => copyToClipboard(item.improved, idx)}>
                                                    {copiedIndex === idx ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                                                </Button>
                                            </div>
                                            <p className="font-medium">{item.improved}</p>
                                        </div>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            )}
        </div>
    )
}
