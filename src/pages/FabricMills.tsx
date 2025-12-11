import { useState, useRef } from 'react'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Badge } from '../components/ui/badge'
import { Checkbox } from '../components/ui/checkbox'
import { Alert, AlertDescription } from '../components/ui/alert'
import { Progress } from '../components/ui/progress'
import { Slider } from '../components/ui/slider'
import {
    Upload,
    Download,
    FileText,
    Gauge,
    Droplets,
    Zap,
    Factory,
    AlertTriangle,
    CheckCircle,
    Ban,
    ExternalLink,
    Award,
    Beaker,
    CloudRain
} from 'lucide-react'

interface FabricMillData {
    fabricBatchId: string
    processes: ProcessType[]
    hazardousChemicals: HazardousChemical[]
    effluent: EffluentData
    waterUsage: number // L/kg
    energyUsage: number // kWh/kg
    emissions: number // kgCO₂e/kg
    higFemScore: number
    hasEffluentReport: boolean
}

interface ProcessType {
    id: string
    name: 'dyeing' | 'printing' | 'finishing'
    isWetProcess: boolean
    selected: boolean
}

interface HazardousChemical {
    id: string
    name: string
    casNumber: string
    hazardClass: string
    usage: number // kg
    hasSDS: boolean // Safety Data Sheet
}

interface EffluentData {
    cod: number // COD mg/L
    bod: number // BOD mg/L
    ph: number
    tss: number // Total Suspended Solids mg/L
    temperature: number // °C
}

interface EffluentReport {
    id: string
    fileName: string
    ipfsHash: string
    uploadDate: string
    testDate: string
    labName: string
    status: 'pending' | 'approved' | 'rejected'
}

const mockProcesses: ProcessType[] = [
    { id: '1', name: 'dyeing', isWetProcess: true, selected: false },
    { id: '2', name: 'printing', isWetProcess: true, selected: false },
    { id: '3', name: 'finishing', isWetProcess: false, selected: false }
]

const mockHazardousChemicals: HazardousChemical[] = [
    {
        id: '1',
        name: 'Formaldehyde',
        casNumber: '50-00-0',
        hazardClass: 'Carcinogen Category 1B',
        usage: 0,
        hasSDS: true
    },
    {
        id: '2',
        name: 'Heavy Metal Dyes',
        casNumber: '7440-43-9',
        hazardClass: 'Environmental Hazard',
        usage: 0,
        hasSDS: false
    }
]

const mockEffluentReports: EffluentReport[] = [
    {
        id: '1',
        fileName: 'Effluent_Analysis_March_2024.pdf',
        ipfsHash: 'QmYwAPJzv5CZsnA8rdVuv2XbPzF5kS2S7DKhYzW3nE7zZq',
        uploadDate: '2024-03-15',
        testDate: '2024-03-10',
        labName: 'Environmental Testing Lab',
        status: 'approved'
    }
]

export function FabricMillsPage() {
    const [fabricData, setFabricData] = useState<FabricMillData>({
        fabricBatchId: '',
        processes: mockProcesses,
        hazardousChemicals: mockHazardousChemicals,
        effluent: {
            cod: 0,
            bod: 0,
            ph: 7.0,
            tss: 0,
            temperature: 25
        },
        waterUsage: 0,
        energyUsage: 0,
        emissions: 0,
        higFemScore: 0,
        hasEffluentReport: true
    })

    const [effluentReports] = useState<EffluentReport[]>(mockEffluentReports)
    const [uploadProgress, setUploadProgress] = useState(0)
    const [isUploading, setIsUploading] = useState(false)
    const fileInputRef = useRef<HTMLInputElement>(null)

    // Validation ranges
    const emissionBenchmarks = {
        excellent: 2.0,
        good: 4.0,
        average: 6.0,
        poor: 8.0
    }

    const effluentLimits = {
        cod: { max: 250, unit: 'mg/L' },
        bod: { max: 100, unit: 'mg/L' },
        ph: { min: 6.0, max: 9.0 },
        tss: { max: 100, unit: 'mg/L' },
        temperature: { max: 40, unit: '°C' }
    }

    // Check if any wet processes are selected
    const hasWetProcesses = fabricData.processes.some(p => p.selected && p.isWetProcess)

    // Check if effluent report is required but missing
    const isEffluentReportRequired = hasWetProcesses && !fabricData.hasEffluentReport

    // Block anchoring if wet process without effluent report
    const canAnchor = !isEffluentReportRequired

    const getEmissionRating = (emissions: number) => {
        if (emissions <= emissionBenchmarks.excellent) return { rating: 'Excellent', color: 'bg-green-500' }
        if (emissions <= emissionBenchmarks.good) return { rating: 'Good', color: 'bg-blue-500' }
        if (emissions <= emissionBenchmarks.average) return { rating: 'Average', color: 'bg-yellow-500' }
        if (emissions <= emissionBenchmarks.poor) return { rating: 'Poor', color: 'bg-orange-500' }
        return { rating: 'Critical', color: 'bg-red-500' }
    }

    const getHiggFemBadge = (score: number) => {
        if (score >= 80) return { level: 'Leader', variant: 'default' as const, icon: '🌟' }
        if (score >= 60) return { level: 'Good', variant: 'secondary' as const, icon: '✅' }
        if (score >= 40) return { level: 'Improving', variant: 'outline' as const, icon: '📈' }
        return { level: 'Needs Action', variant: 'destructive' as const, icon: '⚠️' }
    }

    const isEffluentCompliant = (effluent: EffluentData) => {
        return (
            effluent.cod <= effluentLimits.cod.max &&
            effluent.bod <= effluentLimits.bod.max &&
            effluent.ph >= effluentLimits.ph.min &&
            effluent.ph <= effluentLimits.ph.max &&
            effluent.tss <= effluentLimits.tss.max &&
            effluent.temperature <= effluentLimits.temperature.max
        )
    }

    const handleProcessToggle = (processId: string, checked: boolean) => {
        const updatedProcesses = fabricData.processes.map(process =>
            process.id === processId ? { ...process, selected: checked } : process
        )
        setFabricData({ ...fabricData, processes: updatedProcesses })
    }

    const handleChemicalUpdate = (chemicalId: string, updates: Partial<HazardousChemical>) => {
        const updatedChemicals = fabricData.hazardousChemicals.map(chemical =>
            chemical.id === chemicalId ? { ...chemical, ...updates } : chemical
        )
        setFabricData({ ...fabricData, hazardousChemicals: updatedChemicals })
    }

    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        if (!file) return

        setIsUploading(true)
        setUploadProgress(0)

        // Simulate upload to IPFS
        const interval = setInterval(() => {
            setUploadProgress(prev => {
                if (prev >= 100) {
                    clearInterval(interval)
                    setIsUploading(false)
                    setFabricData({ ...fabricData, hasEffluentReport: true })
                    return 100
                }
                return prev + 5
            })
        }, 100)
    }

    const emissionRating = getEmissionRating(fabricData.emissions)
    const higgBadge = getHiggFemBadge(fabricData.higFemScore)
    const isCompliant = isEffluentCompliant(fabricData.effluent)

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-lg font-medium text-foreground">Fabric Mills (Tier 2)</h1>
                    <p className="text-sm text-muted-foreground">Track dyeing, printing, finishing processes and environmental impact</p>
                </div>

                <div className="flex items-center gap-3">
                    {/* Higg FEM Score Badge */}
                    <Badge variant={higgBadge.variant} className="flex items-center gap-1">
                        <Award className="h-3 w-3" />
                        <span>{higgBadge.icon}</span>
                        Higg FEM: {fabricData.higFemScore} - {higgBadge.level}
                    </Badge>

                    {/* Compliance Status */}
                    <Badge variant={isCompliant ? 'default' : 'destructive'} className="flex items-center gap-1">
                        {isCompliant ? <CheckCircle className="h-3 w-3" /> : <AlertTriangle className="h-3 w-3" />}
                        {isCompliant ? 'Effluent Compliant' : 'Effluent Non-Compliant'}
                    </Badge>
                </div>
            </div>

            {/* Blocking Alert */}
            {isEffluentReportRequired && (
                <Alert variant="destructive" className="text-sm">
                    <Ban className="h-4 w-4" />
                    <AlertDescription>
                        <strong>Anchoring Blocked:</strong> Effluent report is required for wet process lots (dyeing/printing).
                        Upload a valid effluent analysis report to proceed.
                    </AlertDescription>
                </Alert>
            )}

            {/* Main Form */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Form */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="rounded-lg border bg-card">
                        <div className="flex flex-col space-y-1.5 p-6">
                            <h3 className="text-base font-medium">Fabric Processing Details</h3>
                            <p className="text-sm text-muted-foreground">
                                Enter fabric batch information and processing parameters
                            </p>
                        </div>
                        <div className="p-6 pt-0 space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="fabric-batch">Fabric Batch ID</Label>
                                    <Input
                                        id="fabric-batch"
                                        placeholder="Enter fabric batch ID"
                                        value={fabricData.fabricBatchId}
                                        onChange={(e) => setFabricData({ ...fabricData, fabricBatchId: e.target.value })}
                                        className="bg-white"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="higg-fem">Higg FEM Score</Label>
                                    <div className="space-y-2">
                                        <Slider
                                            value={[fabricData.higFemScore]}
                                            onValueChange={(value) => setFabricData({ ...fabricData, higFemScore: value[0] })}
                                            max={100}
                                            step={1}
                                            className="w-full"
                                        />
                                        <div className="text-sm text-muted-foreground">
                                            Score: {fabricData.higFemScore}/100
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Processes Selection */}
                            <div className="space-y-3">
                                <Label>Processes (Select applicable processes)</Label>
                                <div className="grid grid-cols-3 gap-4">
                                    {fabricData.processes.map((process) => (
                                        <div key={process.id} className="flex items-center space-x-2">
                                            <Checkbox
                                                id={process.id}
                                                checked={process.selected}
                                                onCheckedChange={(checked) => handleProcessToggle(process.id, !!checked)}
                                            />
                                            <Label htmlFor={process.id} className="text-sm capitalize">
                                                {process.name}
                                            </Label>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Resource Usage */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="water-usage">Water Usage (L/kg)</Label>
                                    <Input
                                        id="water-usage"
                                        type="number"
                                        min="0"
                                        step="0.1"
                                        value={fabricData.waterUsage || ''}
                                        onChange={(e) => setFabricData({ ...fabricData, waterUsage: Number(e.target.value) })}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="energy-usage">Energy Usage (kWh/kg)</Label>
                                    <Input
                                        id="energy-usage"
                                        type="number"
                                        min="0"
                                        step="0.1"
                                        value={fabricData.energyUsage || ''}
                                        onChange={(e) => setFabricData({ ...fabricData, energyUsage: Number(e.target.value) })}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="emissions">Emissions (kgCO₂e/kg)</Label>
                                    <Input
                                        id="emissions"
                                        type="number"
                                        min="0"
                                        step="0.1"
                                        value={fabricData.emissions || ''}
                                        onChange={(e) => setFabricData({ ...fabricData, emissions: Number(e.target.value) })}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Hazardous Chemicals */}
                    <div className="rounded-lg border bg-card">
                        <div className="flex flex-col space-y-1.5 p-6">
                            <div className="flex items-center gap-2 text-base font-medium">
                                <Beaker className="h-4 w-4" />
                                Hazardous Chemicals
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Track usage of restricted and hazardous substances
                            </p>
                        </div>
                        <div className="p-6 pt-0">
                            <div className="space-y-2">
                                {fabricData.hazardousChemicals.map((chemical) => (
                                    <div key={chemical.id} className="py-2 first:pt-0 last:pb-0">
                                        <div className="grid grid-cols-[2.5fr_1.5fr_1.2fr_auto] gap-4 items-center">
                                            <Input
                                                placeholder="Chemical name"
                                                value={chemical.name}
                                                onChange={(e) => handleChemicalUpdate(chemical.id, { name: e.target.value })}
                                                className="bg-white w-full"
                                            />

                                            <Input
                                                placeholder="CAS Number"
                                                value={chemical.casNumber}
                                                onChange={(e) => handleChemicalUpdate(chemical.id, { casNumber: e.target.value })}
                                                className="bg-white w-full"
                                            />

                                            <Input
                                                type="number"
                                                placeholder="Usage (kg)"
                                                min="0"
                                                value={chemical.usage || ''}
                                                onChange={(e) => handleChemicalUpdate(chemical.id, { usage: Number(e.target.value) })}
                                                className="bg-white w-full"
                                            />

                                            <div className="flex items-center gap-4 min-w-[300px] justify-end">
                                                <Badge
                                                    variant="destructive"
                                                    className="min-w-[180px] flex justify-center"
                                                >
                                                    {chemical.hazardClass}
                                                </Badge>
                                                <div className="flex items-center gap-2 min-w-[110px]">
                                                    <Checkbox
                                                        id={`sds-${chemical.id}`}
                                                        checked={chemical.hasSDS}
                                                        onCheckedChange={(checked) => handleChemicalUpdate(chemical.id, { hasSDS: !!checked })}
                                                    />
                                                    <Label htmlFor={`sds-${chemical.id}`} className="text-sm font-normal">SDS Available</Label>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Effluent Data */}
                    <div className="rounded-lg border bg-card">
                        <div className="flex flex-col space-y-1.5 p-6">
                            <div className="flex items-center gap-2 text-base font-medium">
                                <CloudRain className="h-4 w-4" />
                                Effluent Parameters
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Water quality parameters (COD/BOD/pH/TSS/Temperature)
                            </p>
                        </div>
                        <div className="p-6 pt-0">
                            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="cod">COD (mg/L)</Label>
                                    <Input
                                        id="cod"
                                        type="number"
                                        min="0"
                                        value={fabricData.effluent.cod || ''}
                                        onChange={(e) => setFabricData({
                                            ...fabricData,
                                            effluent: { ...fabricData.effluent, cod: Number(e.target.value) }
                                        })}
                                        className={fabricData.effluent.cod > effluentLimits.cod.max ? 'border-destructive' : ''}
                                    />
                                    <div className="text-xs text-muted-foreground">
                                        Limit: {effluentLimits.cod.max} mg/L
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="bod">BOD (mg/L)</Label>
                                    <Input
                                        id="bod"
                                        type="number"
                                        min="0"
                                        value={fabricData.effluent.bod || ''}
                                        onChange={(e) => setFabricData({
                                            ...fabricData,
                                            effluent: { ...fabricData.effluent, bod: Number(e.target.value) }
                                        })}
                                        className={fabricData.effluent.bod > effluentLimits.bod.max ? 'border-destructive' : ''}
                                    />
                                    <div className="text-xs text-muted-foreground">
                                        Limit: {effluentLimits.bod.max} mg/L
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="ph">pH</Label>
                                    <Input
                                        id="ph"
                                        type="number"
                                        min="0"
                                        max="14"
                                        step="0.1"
                                        value={fabricData.effluent.ph || ''}
                                        onChange={(e) => setFabricData({
                                            ...fabricData,
                                            effluent: { ...fabricData.effluent, ph: Number(e.target.value) }
                                        })}
                                        className={
                                            fabricData.effluent.ph < effluentLimits.ph.min ||
                                                fabricData.effluent.ph > effluentLimits.ph.max ? 'border-destructive' : ''
                                        }
                                    />
                                    <div className="text-xs text-muted-foreground">
                                        Range: {effluentLimits.ph.min}-{effluentLimits.ph.max}
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="tss">TSS (mg/L)</Label>
                                    <Input
                                        id="tss"
                                        type="number"
                                        min="0"
                                        value={fabricData.effluent.tss || ''}
                                        onChange={(e) => setFabricData({
                                            ...fabricData,
                                            effluent: { ...fabricData.effluent, tss: Number(e.target.value) }
                                        })}
                                        className={fabricData.effluent.tss > effluentLimits.tss.max ? 'border-destructive' : ''}
                                    />
                                    <div className="text-xs text-muted-foreground">
                                        Limit: {effluentLimits.tss.max} mg/L
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="temperature">Temp (°C)</Label>
                                    <Input
                                        id="temperature"
                                        type="number"
                                        min="0"
                                        value={fabricData.effluent.temperature || ''}
                                        onChange={(e) => setFabricData({
                                            ...fabricData,
                                            effluent: { ...fabricData.effluent, temperature: Number(e.target.value) }
                                        })}
                                        className={fabricData.effluent.temperature > effluentLimits.temperature.max ? 'border-destructive' : ''}
                                    />
                                    <div className="text-xs text-muted-foreground">
                                        Limit: {effluentLimits.temperature.max}°C
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column - Widgets */}
                <div className="space-y-6">
                    {/* Emissions Gauge */}
                    <div className="rounded-lg border bg-card">
                        <div className="flex flex-col space-y-1.5 p-6">
                            <div className="flex items-center gap-2 text-base font-medium">
                                <Gauge className="h-4 w-4" />
                                Emissions Gauge
                            </div>
                        </div>
                        <div className="p-6 pt-0">
                            <div className="space-y-4">
                                {/* Circular Gauge Visualization */}
                                <div className="relative w-32 h-32 mx-auto">
                                    <div className="w-32 h-32 rounded-full border-8 border-gray-200 relative">
                                        <div
                                            className={`absolute inset-0 rounded-full border-8 border-t-transparent border-r-transparent transition-all duration-500 ${emissionRating.color}`}
                                            style={{
                                                transform: `rotate(${Math.min((fabricData.emissions / 10) * 180, 180)}deg)`,
                                                borderLeftColor: 'transparent',
                                                borderBottomColor: 'transparent'
                                            }}
                                        />
                                        <div className="absolute inset-4 rounded-full bg-card flex items-center justify-center">
                                            <div className="text-center">
                                                <div className="text-lg font-bold">{fabricData.emissions}</div>
                                                <div className="text-xs text-muted-foreground">kgCO₂e/kg</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="text-center space-y-2">
                                    <Badge variant="outline" className="text-sm">
                                        {emissionRating.rating}
                                    </Badge>
                                    <div className="text-xs text-muted-foreground">
                                        Target: &lt; {emissionBenchmarks.excellent} kgCO₂e/kg
                                    </div>
                                </div>

                                {/* Benchmark Scale */}
                                <div className="space-y-1">
                                    <div className="flex justify-between text-xs">
                                        <span>0</span>
                                        <span>{emissionBenchmarks.poor}+</span>
                                    </div>
                                    <div className="h-2 bg-gradient-to-r from-green-500 via-yellow-500 to-red-500 rounded-full" />
                                    <div className="flex justify-between text-xs text-muted-foreground">
                                        <span>Excellent</span>
                                        <span>Critical</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Wastewater Report Uploader */}
                    <div className="rounded-lg border bg-card">
                        <div className="flex flex-col space-y-1.5 p-6">
                            <div className="flex items-center gap-2 text-base font-medium">
                                <Upload className="h-4 w-4" />
                                Wastewater Reports
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Upload effluent analysis reports to IPFS
                            </p>
                        </div>
                        <div className="p-6 pt-0 space-y-4">
                            <Button
                                onClick={() => fileInputRef.current?.click()}
                                variant="outline"
                                className="w-full"
                                disabled={isUploading}
                            >
                                <Upload className="h-3.5 w-3.5 mr-1.5" />
                                {isUploading ? 'Uploading...' : 'Upload Report'}
                            </Button>

                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".pdf,.doc,.docx"
                                className="hidden"
                                onChange={handleFileUpload}
                            />

                            {isUploading && (
                                <div className="space-y-2">
                                    <div className="text-sm text-muted-foreground">
                                        Uploading to IPFS...
                                    </div>
                                    <Progress value={uploadProgress} className="w-full" />
                                </div>
                            )}

                            {/* Existing Reports */}
                            <div className="space-y-2">
                                <Label className="text-sm">Uploaded Reports</Label>
                                {effluentReports.map((report) => (
                                    <div key={report.id} className="rounded-lg bg-muted/50 p-4 space-y-3">
                                        <div className="flex items-center justify-between gap-4">
                                            <div className="flex items-center gap-2 min-w-0">
                                                <FileText className="h-4 w-4 shrink-0" />
                                                <span className="text-sm font-medium truncate">{report.fileName}</span>
                                            </div>
                                            <Badge variant={report.status === 'approved' ? 'default' : 'secondary'} className="shrink-0">
                                                {report.status}
                                            </Badge>
                                        </div>

                                        <div className="text-sm text-muted-foreground space-y-1.5">
                                            <div className="flex items-center justify-between">
                                                <span>Lab:</span>
                                                <span className="font-medium">{report.labName}</span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span>Test Date:</span>
                                                <span className="font-medium">{report.testDate}</span>
                                            </div>
                                            <div className="flex items-center justify-between gap-2">
                                                <span>IPFS:</span>
                                                <code className="font-mono text-xs bg-muted px-2 py-1 rounded truncate">
                                                    {report.ipfsHash}
                                                </code>
                                            </div>
                                        </div>

                                        <div className="flex gap-2 justify-end">
                                            <Button size="icon" variant="ghost" className="h-8 w-8">
                                                <Download className="h-4 w-4" />
                                            </Button>
                                            <Button size="icon" variant="ghost" className="h-8 w-8">
                                                <ExternalLink className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Environmental Summary */}
                    <div className="rounded-lg border bg-card">
                        <div className="flex flex-col space-y-1.5 p-6">
                            <div className="flex items-center gap-2 text-base font-medium">
                                <Factory className="h-4 w-4" />
                                Environmental Summary
                            </div>
                        </div>
                        <div className="p-6 pt-0 space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">Water Usage</span>
                                <div className="flex items-center gap-1">
                                    <Droplets className="h-3.5 w-3.5 text-blue-500" />
                                    <span className="text-sm font-medium">{fabricData.waterUsage} L/kg</span>
                                </div>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">Energy Usage</span>
                                <div className="flex items-center gap-1">
                                    <Zap className="h-3.5 w-3.5 text-yellow-500" />
                                    <span className="text-sm font-medium">{fabricData.energyUsage} kWh/kg</span>
                                </div>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">Processes</span>
                                <span className="text-sm font-medium">
                                    {fabricData.processes.filter(p => p.selected).length} selected
                                </span>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">Can Anchor</span>
                                <div className="flex items-center gap-1">
                                    {canAnchor ? (
                                        <CheckCircle className="h-3.5 w-3.5 text-green-500" />
                                    ) : (
                                        <Ban className="h-3 w-3 text-red-500" />
                                    )}
                                    <span className="text-sm font-medium">
                                        {canAnchor ? 'Yes' : 'Blocked'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-2">
                <Button variant="outline" size="sm">Save Draft</Button>
                <Button disabled={!canAnchor} size="sm">
                    {canAnchor ? 'Save & Anchor' : 'Blocked - Missing Effluent Report'}
                </Button>
            </div>
        </div>
    )
}
