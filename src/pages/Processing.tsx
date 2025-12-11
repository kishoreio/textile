import { useState, useRef } from 'react'
import { Button } from '../components/ui/button'
import { Bar, BarChart, ResponsiveContainer } from 'recharts'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { Badge } from '../components/ui/badge'
import { Checkbox } from '../components/ui/checkbox'
import { Alert, AlertDescription } from '../components/ui/alert'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../components/ui/accordion'
import { Progress } from '../components/ui/progress'
import { ScrollArea } from '../components/ui/scroll-area'
import {
    Search,
    Upload,
    Download,
    FileText,
    Trash2,
    TrendingUp,
    TrendingDown,
    AlertTriangle,
    CheckCircle,
    Zap,
    Recycle,
    Factory,
    Shield,
    ExternalLink
} from 'lucide-react'

interface ProcessingData {
    spinnerId: string
    yarnBatchId: string
    energyUsage: number // kWh/kg
    waterUsage: number // L/kg
    wastePercentage: number
    processingType: 'dry' | 'wet'
    chemicals: ChemicalUsage[]
}

interface ChemicalUsage {
    id: string
    name: string
    casNumber: string
    usage: number // kg
    isZDHCCompliant: boolean
    isREACHCompliant: boolean
    riskLevel: 'low' | 'medium' | 'high'
}

interface Attachment {
    id: string
    fileName: string
    fileType: string
    uploadDate: string
    size: number
    category: 'certificate' | 'report' | 'test_result' | 'other'
}

interface TrendData {
    period: string
    energy: number
    waste: number
}

const mockSpinners = [
    { id: 'SP-001', name: 'Acme Spinning Co.', location: 'Gujarat, India' },
    { id: 'SP-002', name: 'Modern Textiles Ltd.', location: 'Tamil Nadu, India' },
    { id: 'SP-003', name: 'EcoSpin Industries', location: 'Punjab, India' }
]

const mockChemicals: ChemicalUsage[] = [
    {
        id: '1',
        name: 'Sodium Hydroxide',
        casNumber: '1310-73-2',
        usage: 5.2,
        isZDHCCompliant: true,
        isREACHCompliant: true,
        riskLevel: 'medium'
    },
    {
        id: '2',
        name: 'Hydrogen Peroxide',
        casNumber: '7722-84-1',
        usage: 2.8,
        isZDHCCompliant: true,
        isREACHCompliant: true,
        riskLevel: 'low'
    }
]

const mockAttachments: Attachment[] = [
    {
        id: '1',
        fileName: 'ZDHC_Compliance_Certificate.pdf',
        fileType: 'application/pdf',
        uploadDate: '2024-01-15',
        size: 2.4,
        category: 'certificate'
    },
    {
        id: '2',
        fileName: 'Energy_Usage_Report_Q1.xlsx',
        fileType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        uploadDate: '2024-01-10',
        size: 1.8,
        category: 'report'
    }
]

const mockTrendData = [
    { name: 'Jan', value: 12.5 },
    { name: 'Feb', value: 11.8 },
    { name: 'Mar', value: 13.2 },
    { name: 'Apr', value: 10.9 },
    { name: 'May', value: 12.1 },
    { name: 'Jun', value: 11.5 }
]

const mockWasteTrendData = [
    { name: 'Jan', value: 3.2 },
    { name: 'Feb', value: 2.9 },
    { name: 'Mar', value: 3.5 },
    { name: 'Apr', value: 2.7 },
    { name: 'May', value: 3.1 },
    { name: 'Jun', value: 2.8 }
]

export function ProcessingPage() {
    const [processingData, setProcessingData] = useState<ProcessingData>({
        spinnerId: '',
        yarnBatchId: '',
        energyUsage: 0,
        waterUsage: 0,
        wastePercentage: 0,
        processingType: 'dry',
        chemicals: mockChemicals
    })

    const [selectedSpinner, setSelectedSpinner] = useState<typeof mockSpinners[0] | null>(null)
    const [attachments] = useState<Attachment[]>(mockAttachments)
    const [uploadProgress, setUploadProgress] = useState(0)
    const fileInputRef = useRef<HTMLInputElement>(null)

    // Validation ranges
    const energyRange = { min: 8, max: 20 } // kWh/kg
    const waterRange = { min: 50, max: 200 } // L/kg
    const wasteRange = { min: 0, max: 8 } // %

    // Validation functions
    const validateRange = (value: number, range: { min: number; max: number }) => {
        return value >= range.min && value <= range.max
    }

    const isEnergyValid = validateRange(processingData.energyUsage, energyRange)
    const isWaterValid = validateRange(processingData.waterUsage, waterRange)
    const isWasteValid = validateRange(processingData.wastePercentage, wasteRange)

    // ZDHC validation
    const hasZDHCCompliantChemicals = processingData.processingType === 'wet'
        ? processingData.chemicals.every(chemical => chemical.isZDHCCompliant)
        : true

    const getComplianceStatus = () => {
        const reachCompliant = processingData.chemicals.every(chemical => chemical.isREACHCompliant)
        const zdhcCompliant = hasZDHCCompliantChemicals
        const rangesValid = isEnergyValid && isWaterValid && isWasteValid

        if (reachCompliant && zdhcCompliant && rangesValid) return 'compliant'
        if (!rangesValid) return 'warning'
        return 'non-compliant'
    }

    const handleSpinnerSelect = (spinnerId: string) => {
        const spinner = mockSpinners.find(s => s.id === spinnerId)
        setSelectedSpinner(spinner || null)
        setProcessingData({ ...processingData, spinnerId })
    }

    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        if (!file) return

        setUploadProgress(0)
        const interval = setInterval(() => {
            setUploadProgress(prev => {
                if (prev >= 100) {
                    clearInterval(interval)
                    return 100
                }
                return prev + 10
            })
        }, 200)
    }

    const updateChemical = (id: string, updates: Partial<ChemicalUsage>) => {
        const updatedChemicals = processingData.chemicals.map(chemical =>
            chemical.id === id ? { ...chemical, ...updates } : chemical
        )
        setProcessingData({ ...processingData, chemicals: updatedChemicals })
    }

    const addChemical = () => {
        const newChemical: ChemicalUsage = {
            id: String(processingData.chemicals.length + 1),
            name: '',
            casNumber: '',
            usage: 0,
            isZDHCCompliant: false,
            isREACHCompliant: false,
            riskLevel: 'low'
        }
        setProcessingData({
            ...processingData,
            chemicals: [...processingData.chemicals, newChemical]
        })
    }

    const removeChemical = (id: string) => {
        setProcessingData({
            ...processingData,
            chemicals: processingData.chemicals.filter(chemical => chemical.id !== id)
        })
    }

    const getTrendDirection = (current: number, previous: number) => {
        if (!current || !previous) return 'stable'
        if (current > previous) return 'up'
        if (current < previous) return 'down'
        return 'stable'
    }

    const getPercentageChange = (current: number, previous: number) => {
        if (!current || !previous) return '0'
        return Math.abs(((current - previous) / previous) * 100).toFixed(1)
    }

    const complianceStatus = getComplianceStatus()

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-lg font-medium text-foreground">Primary Processing (Tier 3)</h1>
                    <p className="text-sm text-muted-foreground">Track energy, water, chemicals, and waste in the spinning process</p>
                </div>

                <div className="flex items-center gap-3">
                    {/* Compliance Badges */}
                    <Badge
                        variant={complianceStatus === 'compliant' ? 'default' : complianceStatus === 'warning' ? 'secondary' : 'destructive'}
                        className="flex items-center gap-1"
                    >
                        {complianceStatus === 'compliant' ? (
                            <CheckCircle className="h-3 w-3" />
                        ) : (
                            <AlertTriangle className="h-3 w-3" />
                        )}
                        {complianceStatus === 'compliant' ? 'Fully Compliant' :
                            complianceStatus === 'warning' ? 'Range Warnings' : 'Non-Compliant'}
                    </Badge>

                    <Badge variant="outline" className="flex items-center gap-1">
                        <Shield className="h-3 w-3" />
                        REACH
                    </Badge>

                    {processingData.processingType === 'wet' && (
                        <Badge
                            variant={hasZDHCCompliantChemicals ? 'default' : 'destructive'}
                            className="flex items-center gap-1"
                        >
                            <Shield className="h-3 w-3" />
                            ZDHC
                        </Badge>
                    )}
                </div>
            </div>

            {/* Main Form */}
            <div className="rounded-lg border bg-card">
                <div className="flex flex-col space-y-1.5 p-6">
                    <div className="flex items-center gap-2 text-base font-medium">
                        Processing Details
                    </div>
                    <p className="text-sm text-muted-foreground">
                        Enter spinner information and processing parameters
                    </p>
                </div>
                <div className="p-6 pt-0 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="spinner-select">Spinner ID</Label>
                            <div className="flex gap-2">
                                <Select value={processingData.spinnerId} onValueChange={handleSpinnerSelect}>
                                    <SelectTrigger id="spinner-select">
                                        <SelectValue placeholder="Search and select spinner" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {mockSpinners.map((spinner) => (
                                            <SelectItem key={spinner.id} value={spinner.id}>
                                                <div className="flex items-center gap-2">
                                                    <Factory className="h-4 w-4" />
                                                    <div>
                                                        <div className="font-medium">{spinner.id}</div>
                                                        <div className="text-xs text-muted-foreground">{spinner.name}</div>
                                                    </div>
                                                </div>
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <Button variant="outline" size="icon">
                                    <Search className="h-4 w-4" />
                                </Button>
                            </div>
                            {selectedSpinner && (
                                <div className="text-sm text-muted-foreground">
                                    {selectedSpinner.name}, {selectedSpinner.location}
                                </div>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="yarn-batch">Yarn Batch ID</Label>
                            <Input
                                id="yarn-batch"
                                placeholder="Enter yarn batch ID"
                                value={processingData.yarnBatchId}
                                onChange={(e) => setProcessingData({ ...processingData, yarnBatchId: e.target.value })}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="processing-type">Processing Type</Label>
                            <Select
                                value={processingData.processingType}
                                onValueChange={(value: 'dry' | 'wet') => setProcessingData({ ...processingData, processingType: value })}
                            >
                                <SelectTrigger id="processing-type">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="dry">Dry Processing</SelectItem>
                                    <SelectItem value="wet">Wet Processing</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="energy-usage">Energy Usage (kWh/kg)</Label>
                            <Input
                                id="energy-usage"
                                type="number"
                                min="0"
                                step="0.1"
                                placeholder="Enter energy usage"
                                value={processingData.energyUsage || ''}
                                onChange={(e) => setProcessingData({ ...processingData, energyUsage: Number(e.target.value) })}
                                className={!isEnergyValid && processingData.energyUsage > 0 ? 'border-destructive' : ''}
                            />
                            {!isEnergyValid && processingData.energyUsage > 0 && (
                                <div className="text-sm text-destructive">
                                    Typical range: {energyRange.min}-{energyRange.max} kWh/kg
                                </div>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="water-usage">Water Usage (L/kg)</Label>
                            <Input
                                id="water-usage"
                                type="number"
                                min="0"
                                step="0.1"
                                placeholder="Enter water usage"
                                value={processingData.waterUsage || ''}
                                onChange={(e) => setProcessingData({ ...processingData, waterUsage: Number(e.target.value) })}
                                className={!isWaterValid && processingData.waterUsage > 0 ? 'border-destructive' : ''}
                            />
                            {!isWaterValid && processingData.waterUsage > 0 && (
                                <div className="text-sm text-destructive">
                                    Typical range: {waterRange.min}-{waterRange.max} L/kg
                                </div>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="waste-percentage">Waste Percentage (%)</Label>
                            <Input
                                id="waste-percentage"
                                type="number"
                                min="0"
                                max="100"
                                step="0.1"
                                placeholder="Enter waste percentage"
                                value={processingData.wastePercentage || ''}
                                onChange={(e) => setProcessingData({ ...processingData, wastePercentage: Number(e.target.value) })}
                                className={!isWasteValid && processingData.wastePercentage > 0 ? 'border-destructive' : ''}
                            />
                            {!isWasteValid && processingData.wastePercentage > 0 && (
                                <div className="text-sm text-destructive">
                                    Typical range: {wasteRange.min}-{wasteRange.max}%
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Trend Mini-Charts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-lg border bg-card">
                    <div className="flex flex-col space-y-1.5 p-6 pb-3">
                        <div className="flex items-center gap-2 text-base font-medium">
                            <Zap className="h-4 w-4" />
                            Energy Trend
                        </div>
                    </div>
                    <div className="p-6 pt-0">
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">Current: {processingData.energyUsage} kWh/kg</span>
                                <div className="flex items-center gap-1">
                                    {getTrendDirection(mockTrendData[5].value, mockTrendData[4].value) === 'up' ? (
                                        <TrendingUp className="h-4 w-4 text-red-500" />
                                    ) : (
                                        <TrendingDown className="h-4 w-4 text-green-500" />
                                    )}
                                    <span className="text-sm">
                                        {getPercentageChange(mockTrendData[5].value, mockTrendData[4].value)}%
                                    </span>
                                </div>
                            </div>
                            <div className="h-[120px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart
                                        data={mockTrendData}
                                        margin={{ top: 5, right: 5, bottom: 5, left: 5 }}
                                    >
                                        <Bar
                                            dataKey="value"
                                            fill="currentColor"
                                            className="fill-primary/20"
                                            radius={[4, 4, 0, 0]}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="rounded-lg border bg-card">
                    <div className="flex flex-col space-y-1.5 p-6 pb-3">
                        <div className="flex items-center gap-2 text-base font-medium">
                            <Recycle className="h-4 w-4" />
                            Waste Trend
                        </div>
                    </div>
                    <div className="p-6 pt-0">
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">Current: {processingData.wastePercentage}%</span>
                                <div className="flex items-center gap-1">
                                    {getTrendDirection(mockWasteTrendData[5].value, mockWasteTrendData[4].value) === 'up' ? (
                                        <TrendingUp className="h-4 w-4 text-red-500" />
                                    ) : (
                                        <TrendingDown className="h-4 w-4 text-green-500" />
                                    )}
                                    <span className="text-sm">
                                        {getPercentageChange(mockWasteTrendData[5].value, mockWasteTrendData[4].value)}%
                                    </span>
                                </div>
                            </div>
                            <div className="h-[120px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart
                                        data={mockWasteTrendData}
                                        margin={{ top: 5, right: 5, bottom: 5, left: 5 }}
                                    >
                                        <Bar
                                            dataKey="value"
                                            fill="currentColor"
                                            className="fill-secondary/60"
                                            radius={[4, 4, 0, 0]}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Chemicals Section */}
            <div className="rounded-lg border bg-card">
                <div className="p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-base font-medium">Chemical Usage (REACH/ZDHC)</h3>
                            <p className="text-sm text-muted-foreground">
                                Track chemical usage and compliance status
                            </p>
                        </div>
                        <Button onClick={addChemical}>Add Chemical</Button>
                    </div>
                </div>
                <div className="p-6 pt-0">
                    {processingData.processingType === 'wet' && !hasZDHCCompliantChemicals && (
                        <Alert variant="destructive" className="mb-4">
                            <AlertTriangle className="h-4 w-4" />
                            <AlertDescription>
                                Wet processing requires all chemicals to be ZDHC compliant.
                            </AlertDescription>
                        </Alert>
                    )}

                    <div className="space-y-3">
                        {processingData.chemicals.map((chemical) => (
                            <div key={chemical.id} className="py-4 first:pt-0 last:pb-0 hover:bg-muted/50 rounded-lg">
                                <div className="grid grid-cols-[2fr_1.5fr_1fr_auto_auto] gap-6 items-center">
                                    <Input
                                        placeholder="Chemical name"
                                        value={chemical.name}
                                        onChange={(e) => updateChemical(chemical.id, { name: e.target.value })}
                                        className="bg-white"
                                    />

                                    <Input
                                        placeholder="CAS Number"
                                        value={chemical.casNumber}
                                        onChange={(e) => updateChemical(chemical.id, { casNumber: e.target.value })}
                                        className="bg-white"
                                    />

                                    <Input
                                        type="number"
                                        placeholder="Usage (kg)"
                                        value={chemical.usage || ''}
                                        onChange={(e) => updateChemical(chemical.id, { usage: Number(e.target.value) })}
                                        className="bg-white"
                                    />

                                    <div className="flex items-center gap-6 min-w-[220px]">
                                        <div className="flex items-center gap-2 w-[100px]">
                                            <Checkbox
                                                id={`reach-${chemical.id}`}
                                                checked={chemical.isREACHCompliant}
                                                onCheckedChange={(checked) => updateChemical(chemical.id, { isREACHCompliant: !!checked })}
                                            />
                                            <Label htmlFor={`reach-${chemical.id}`} className="text-sm font-normal">REACH</Label>
                                        </div>
                                        <div className="flex items-center gap-2 w-[100px]">
                                            <Checkbox
                                                id={`zdhc-${chemical.id}`}
                                                checked={chemical.isZDHCCompliant}
                                                onCheckedChange={(checked) => updateChemical(chemical.id, { isZDHCCompliant: !!checked })}
                                            />
                                            <Label htmlFor={`zdhc-${chemical.id}`} className="text-sm font-normal">ZDHC</Label>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-end gap-3 min-w-[180px]">
                                        <Badge
                                            variant={chemical.riskLevel === 'low' ? 'default' : chemical.riskLevel === 'medium' ? 'secondary' : 'destructive'}
                                            className="capitalize min-w-[90px] flex justify-center"
                                        >
                                            {chemical.riskLevel} Risk
                                        </Badge>
                                        <Button
                                            size="icon"
                                            variant="ghost"
                                            onClick={() => removeChemical(chemical.id)}
                                            className="h-8 w-8 shrink-0"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Attachment Vault */}
            <div className="rounded-lg border bg-card">
                <div className="p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-base font-medium">Attachment Vault</h3>
                            <p className="text-sm text-muted-foreground">
                                Store certificates, reports, and test results
                            </p>
                        </div>
                        <Button onClick={() => fileInputRef.current?.click()}>
                            <Upload className="h-4 w-4 mr-2" />
                            Upload File
                        </Button>
                        <input
                            ref={fileInputRef}
                            type="file"
                            className="hidden"
                            onChange={handleFileUpload}
                        />
                    </div>
                </div>
                <div className="p-6 pt-0">
                    {uploadProgress > 0 && uploadProgress < 100 && (
                        <div className="mb-4 space-y-2">
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Upload className="h-4 w-4" />
                                Uploading file...
                            </div>
                            <Progress value={uploadProgress} className="w-full" />
                        </div>
                    )}

                    <Accordion type="single" collapsible className="w-full">
                        <AccordionItem value="certificates">
                            <AccordionTrigger>Certificates (1)</AccordionTrigger>
                            <AccordionContent>
                                <ScrollArea className="h-32">
                                    {attachments.filter(att => att.category === 'certificate').map((file) => (
                                        <div key={file.id} className="flex items-center justify-between p-2 border-b last:border-b-0">
                                            <div className="flex items-center gap-2">
                                                <FileText className="h-4 w-4" />
                                                <div>
                                                    <div className="text-sm font-medium">{file.fileName}</div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {file.size} MB • {file.uploadDate}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex gap-1">
                                                <Button size="sm" variant="ghost">
                                                    <Download className="h-3 w-3" />
                                                </Button>
                                                <Button size="sm" variant="ghost">
                                                    <ExternalLink className="h-3 w-3" />
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </ScrollArea>
                            </AccordionContent>
                        </AccordionItem>

                        <AccordionItem value="reports">
                            <AccordionTrigger>Reports (1)</AccordionTrigger>
                            <AccordionContent>
                                <ScrollArea className="h-32">
                                    {attachments.filter(att => att.category === 'report').map((file) => (
                                        <div key={file.id} className="flex items-center justify-between p-2 border-b last:border-b-0">
                                            <div className="flex items-center gap-2">
                                                <FileText className="h-4 w-4" />
                                                <div>
                                                    <div className="text-sm font-medium">{file.fileName}</div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {file.size} MB • {file.uploadDate}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex gap-1">
                                                <Button size="sm" variant="ghost">
                                                    <Download className="h-3 w-3" />
                                                </Button>
                                                <Button size="sm" variant="ghost">
                                                    <ExternalLink className="h-3 w-3" />
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </ScrollArea>
                            </AccordionContent>
                        </AccordionItem>

                        <AccordionItem value="test-results">
                            <AccordionTrigger>Test Results (0)</AccordionTrigger>
                            <AccordionContent>
                                <div className="text-sm text-muted-foreground text-center py-4">
                                    No test results uploaded yet
                                </div>
                            </AccordionContent>
                        </AccordionItem>
                    </Accordion>
                </div>
            </div>
        </div>
    )
}
