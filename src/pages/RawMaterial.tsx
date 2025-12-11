import { useState, useRef } from 'react'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Input } from '../components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { Badge } from '../components/ui/badge'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '../components/ui/sheet'
import { ScrollArea } from '../components/ui/scroll-area'
import { Progress } from '../components/ui/progress'
import { Alert, AlertDescription } from '../components/ui/alert'
import {
    Upload,
    Download,
    Plus,
    Edit3,
    FileText,
    Calendar,
    Building,
    Globe,
    Droplets,
    Leaf,
    AlertTriangle,
    CheckCircle,
    X,
    Eye,
    Trash2,
    Sparkles
} from 'lucide-react'

interface RawMaterial {
    id: string
    fibreType: string
    composition: number
    certifications: string[]
    originCountry: string
    originFacility: string
    recycledPercentage: number
    waterUsage: number // m³/kg
    carbonFootprint: number // kgCO₂e/kg
}

interface Certificate {
    id: string
    type: 'GOTS' | 'BCI' | 'OEKO-TEX' | 'OCS' | 'GRS'
    fileName: string
    ipfsHash: string
    validFrom: string
    validTo: string
    issuer: string
    status: 'valid' | 'expired' | 'pending'
}

const mockRawMaterials: RawMaterial[] = [
    {
        id: '1',
        fibreType: 'Organic Cotton',
        composition: 60,
        certifications: ['GOTS', 'OCS'],
        originCountry: 'India',
        originFacility: 'Gujarat Cotton Mills',
        recycledPercentage: 0,
        waterUsage: 2.5,
        carbonFootprint: 1.8
    },
    {
        id: '2',
        fibreType: 'Recycled Polyester',
        composition: 30,
        certifications: ['GRS'],
        originCountry: 'Turkey',
        originFacility: 'Aksa Textile',
        recycledPercentage: 100,
        waterUsage: 0.8,
        carbonFootprint: 2.1
    },
    {
        id: '3',
        fibreType: 'Elastane',
        composition: 10,
        certifications: ['OEKO-TEX'],
        originCountry: 'Germany',
        originFacility: 'INVISTA GmbH',
        recycledPercentage: 0,
        waterUsage: 0.3,
        carbonFootprint: 4.2
    }
]

const mockCertificates: Certificate[] = [
    {
        id: '1',
        type: 'GOTS',
        fileName: 'GOTS_Certificate_2024.pdf',
        ipfsHash: 'QmYwAPJzv5CZsnA8rdVuv2XbPzF5kS2S7DKhYzW3nE7zZq',
        validFrom: '2024-01-01',
        validTo: '2025-12-31',
        issuer: 'Control Union',
        status: 'valid'
    },
    {
        id: '2',
        type: 'OCS',
        fileName: 'OCS_Certificate_2024.pdf',
        ipfsHash: 'QmPzF5kS2S7DKhYzW3nE7zZqYwAPJzv5CZsnA8rdVuv2Xb',
        validFrom: '2024-01-01',
        validTo: '2024-12-31',
        issuer: 'ECOCERT',
        status: 'valid'
    }
]

export function RawMaterialPage() {
    const [materials, setMaterials] = useState<RawMaterial[]>([])
    const [editingMaterial, setEditingMaterial] = useState<RawMaterial | null>(null)
    const [selectedMaterial, setSelectedMaterial] = useState<RawMaterial | null>(null)
    const [certificates] = useState<Certificate[]>(mockCertificates)
    const [uploadProgress, setUploadProgress] = useState(0)
    const [isAiProcessing, setIsAiProcessing] = useState(false)
    const fileInputRef = useRef<HTMLInputElement>(null)
    const csvInputRef = useRef<HTMLInputElement>(null)

    // Calculate total composition
    const totalComposition = materials.reduce((sum, material) => sum + material.composition, 0)
    const isCompositionValid = totalComposition === 100

    // Validation functions
    const validateMaterial = (material: RawMaterial) => {
        const errors: string[] = []

        if (!material.fibreType) errors.push('Fibre type is required')
        if (material.composition <= 0 || material.composition > 100) errors.push('Composition must be between 1-100%')
        if (!material.originCountry) errors.push('Origin country is required')
        if (!material.originFacility) errors.push('Origin facility is required')
        if (material.recycledPercentage < 0 || material.recycledPercentage > 100) errors.push('Recycled % must be between 0-100%')

        // Certification requirements by fibre type
        if (material.fibreType === 'Organic Cotton' && !material.certifications.includes('GOTS')) {
            errors.push('Organic Cotton requires GOTS certification')
        }
        if (material.fibreType === 'Recycled Polyester' && !material.certifications.includes('GRS')) {
            errors.push('Recycled Polyester requires GRS certification')
        }

        return errors
    }

    // AI anomaly detection
    const getAnomalyHints = (material: RawMaterial) => {
        const hints: string[] = []

        // Unusual water usage patterns
        if (material.fibreType === 'Cotton' && material.waterUsage < 1.5) {
            hints.push('Water usage seems low for cotton - typical range is 2-4 m³/kg')
        }
        if (material.fibreType === 'Polyester' && material.waterUsage > 1.5) {
            hints.push('Water usage seems high for polyester - typical range is 0.5-1 m³/kg')
        }

        // Carbon footprint anomalies
        if (material.carbonFootprint > 5) {
            hints.push('Carbon footprint is unusually high - consider verification')
        }

        return hints
    }

    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>, type: 'csv' | 'certificate') => {
        const file = event.target.files?.[0]
        if (!file) return

        if (type === 'csv') {
            // Mock CSV processing
            setUploadProgress(0)
            const interval = setInterval(() => {
                setUploadProgress(prev => {
                    if (prev >= 100) {
                        clearInterval(interval)
                        // Add mock data when upload completes
                        setMaterials(mockRawMaterials.slice(0, 4))
                        return 100
                    }
                    return prev + 10
                })
            }, 200)
        } else {
            // Mock certificate upload with AI processing
            setIsAiProcessing(true)
            setUploadProgress(0)

            const interval = setInterval(() => {
                setUploadProgress(prev => {
                    if (prev >= 100) {
                        clearInterval(interval)
                        setIsAiProcessing(false)
                        return 100
                    }
                    return prev + 5
                })
            }, 100)
        }
    }

    const getCertificationBadgeVariant = (cert: string) => {
        switch (cert) {
            case 'GOTS': return 'default'
            case 'BCI': return 'secondary'
            case 'OEKO-TEX': return 'outline'
            case 'GRS': return 'destructive'
            case 'OCS': return 'default'
            default: return 'secondary'
        }
    }

    const addNewMaterial = () => {
        const newMaterial: RawMaterial = {
            id: String(materials.length + 1),
            fibreType: '',
            composition: 0,
            certifications: [],
            originCountry: '',
            originFacility: '',
            recycledPercentage: 0,
            waterUsage: 0,
            carbonFootprint: 0
        }
        setMaterials([...materials, newMaterial])
        setEditingMaterial(newMaterial)
    }

    const updateMaterial = (id: string, updates: Partial<RawMaterial>) => {
        setMaterials(materials.map(material =>
            material.id === id ? { ...material, ...updates } : material
        ))
    }

    const deleteMaterial = (id: string) => {
        setMaterials(materials.filter(material => material.id !== id))
    }

    const averageWater = materials.length
        ? (materials.reduce((sum, m) => sum + m.waterUsage, 0) / materials.length).toFixed(2)
        : '0'
    const averageCo2 = materials.length
        ? (materials.reduce((sum, m) => sum + m.carbonFootprint, 0) / materials.length).toFixed(2)
        : '0'

    return (
        <div className="space-y-6 animate-in fade-in-10 slide-in-from-bottom-4 duration-300">
            {/* Header + actions */}
            <Card className="overflow-hidden border-none bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-slate-50 shadow-lg">
                <CardHeader className="pb-4">
                    <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1.5">
                            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium tracking-wide">
                                <Sparkles className="h-3.5 w-3.5 text-amber-300 animate-pulse" />
                                Intelligent tier‑4 material composer
                            </div>
                            <CardTitle className="text-xl font-semibold">
                                Raw Materials (Tier 4)
                            </CardTitle>
                            <CardDescription className="text-slate-200/80">
                                Manage fibre composition, certifications, and sustainability metrics with live
                                validation and AI-assisted checks.
                            </CardDescription>
                        </div>

                        <div className="flex gap-2">
                            <Button
                                size="sm"
                                variant="outline"
                                className="border-white/20 bg-white/5 text-slate-50 hover:bg-white/15"
                                onClick={() => csvInputRef.current?.click()}
                            >
                                <Upload className="mr-1.5 h-3.5 w-3.5" />
                                Bulk CSV Upload
                            </Button>
                            <input
                                ref={csvInputRef}
                                type="file"
                                accept=".csv"
                                className="hidden"
                                onChange={(e) => handleFileUpload(e, 'csv')}
                            />

                            <Button
                                size="sm"
                                className="bg-emerald-500 text-emerald-950 shadow-md shadow-emerald-500/30 hover:bg-emerald-400"
                                onClick={addNewMaterial}
                            >
                                <Plus className="mr-1.5 h-3.5 w-3.5" />
                                Add Material
                            </Button>
                        </div>
                    </div>
                </CardHeader>

                <CardContent className="border-t border-white/10 bg-gradient-to-r from-white/5 via-white/0 to-white/5 px-6 py-4">
                    <div className="grid gap-4 sm:grid-cols-3">
                        <div className="group relative overflow-hidden rounded-lg border border-white/15 bg-white/5 p-3 backdrop-blur-sm transition hover:border-emerald-300/70 hover:bg-emerald-950/20">
                            <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 transition group-hover:translate-x-full group-hover:opacity-100" />
                            <div className="flex items-center justify-between gap-2">
                                <div className="space-y-0.5">
                                    <p className="text-[11px] uppercase tracking-[0.16em] text-slate-200/70">
                                        Total composition
                                    </p>
                                    <p
                                        className={`text-lg font-semibold ${isCompositionValid ? 'text-emerald-300' : 'text-rose-300'
                                            }`}
                                    >
                                        {totalComposition}%
                                    </p>
                                </div>
                                <div className="relative h-10 w-10">
                                    <div className="absolute inset-0 rounded-full border border-white/15" />
                                    <div
                                        className={`absolute inset-1 rounded-full border-2 ${isCompositionValid
                                            ? 'border-emerald-400'
                                            : 'border-rose-400 animate-pulse'
                                            }`}
                                        style={{
                                            clipPath: `inset(${Math.max(
                                                0,
                                                100 - totalComposition
                                            )}% 0 0 0)`,
                                        }}
                                    />
                                    <span className="absolute inset-0 flex items-center justify-center text-[11px] font-medium">
                                        100%
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="rounded-lg border border-white/15 bg-white/5 p-3 backdrop-blur-sm">
                            <div className="flex items-center justify-between gap-2">
                                <div className="space-y-0.5">
                                    <p className="text-[11px] uppercase tracking-[0.16em] text-slate-200/70">
                                        Materials
                                    </p>
                                    <p className="text-lg font-semibold">{materials.length}</p>
                                </div>
                                <div className="flex items-center gap-1 text-xs text-slate-200/80">
                                    <Leaf className="h-3.5 w-3.5 text-emerald-300" />
                                    <span>Blend coverage overview</span>
                                </div>
                            </div>
                        </div>

                        <div className="rounded-lg border border-white/15 bg-white/5 p-3 backdrop-blur-sm">
                            <div className="flex items-center justify-between gap-2">
                                <div className="space-y-1">
                                    <p className="text-[11px] uppercase tracking-[0.16em] text-slate-200/70">
                                        Impact snapshot
                                    </p>
                                    <div className="flex flex-wrap gap-3 text-xs text-slate-100/80">
                                        <span className="inline-flex items-center gap-1">
                                            <Droplets className="h-3.5 w-3.5 text-sky-300" />
                                            Avg. {averageWater} m³/kg
                                        </span>
                                        <span className="inline-flex items-center gap-1">
                                            <Leaf className="h-3.5 w-3.5 text-emerald-300" />
                                            Avg. {averageCo2} kgCO₂e/kg
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Composition Validation Alert */}
            {!isCompositionValid && (
                <Alert className="border-red-200 bg-red-50/80 text-red-900 shadow-sm animate-in fade-in-10 slide-in-from-top-2">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                        Total composition is {totalComposition}%. Materials must sum to exactly 100%.
                    </AlertDescription>
                </Alert>
            )}

            {/* Main Table */}
            <Card className="border border-border/80 shadow-sm">
                <CardHeader className="pb-4">
                    <div className="flex items-center justify-between gap-2">
                        <div>
                            <CardTitle className="text-base">Material line‑items</CardTitle>
                            <CardDescription>
                                Configure fibre breakdowns, origins, and environmental metrics per material.
                            </CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="pt-0">
                    <ScrollArea className="h-[420px] rounded-xl border border-border/80 bg-gradient-to-b from-white to-muted/40 shadow-inner">
                        <Table className="min-w-full text-sm">
                            <TableHeader className="sticky top-0 z-10 bg-white/90 text-[11px] uppercase tracking-[0.2em] text-muted-foreground backdrop-blur">
                                <TableRow>
                                    <TableHead className="font-semibold text-foreground">Fibre Type</TableHead>
                                    <TableHead className="font-semibold text-foreground">% Composition</TableHead>
                                    <TableHead className="font-semibold text-foreground">Certifications</TableHead>
                                    <TableHead className="font-semibold text-foreground">Origin</TableHead>
                                    <TableHead className="font-semibold text-foreground">Recycled %</TableHead>
                                    <TableHead className="font-semibold text-foreground">Water (m³/kg)</TableHead>
                                    <TableHead className="font-semibold text-foreground">CO₂ (kgCO₂e/kg)</TableHead>
                                    <TableHead className="w-[140px] text-right font-semibold text-foreground">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {materials.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={8} className="h-[320px] text-center">
                                            <div className="relative mx-auto flex max-w-sm flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-muted bg-gradient-to-b from-muted/70 to-background/40 p-8">
                                                <div className="pointer-events-none absolute inset-x-8 -top-10 h-24 rounded-full bg-gradient-to-b from-emerald-500/15 via-emerald-500/0 to-transparent blur-2xl" />
                                                <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-background shadow-md shadow-emerald-500/20">
                                                    <FileText className="h-7 w-7 text-muted-foreground" />
                                                </div>
                                                <div className="space-y-1">
                                                    <p className="text-sm font-medium text-foreground">
                                                        No materials added yet
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        Upload a CSV file to auto-generate rows or start with a blank
                                                        composition.
                                                    </p>
                                                </div>
                                                <div className="flex flex-wrap justify-center gap-2 text-xs">
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        className="animate-in fade-in-10 slide-in-from-bottom-2"
                                                        onClick={() => csvInputRef.current?.click()}
                                                    >
                                                        <Upload className="mr-1.5 h-3.5 w-3.5" />
                                                        Import CSV
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        className="bg-emerald-500 text-emerald-950 shadow-sm hover:bg-emerald-400"
                                                        onClick={addNewMaterial}
                                                    >
                                                        <Plus className="mr-1.5 h-3.5 w-3.5" />
                                                        Add first material
                                                    </Button>
                                                </div>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    materials.map((material) => {
                                        const errors = validateMaterial(material)
                                        const hints = getAnomalyHints(material)
                                        const hasIssues = errors.length > 0 || hints.length > 0

                                        return (
                                            <TableRow
                                                key={material.id}
                                                className={`relative transition-all duration-200 hover:-translate-y-[1px] ${hasIssues
                                                    ? 'bg-destructive/5 hover:bg-destructive/10'
                                                    : 'hover:bg-muted/50'
                                                    }`}
                                            >
                                                <TableCell className="align-top">
                                                    {editingMaterial?.id === material.id ? (
                                                        <div className="animate-in fade-in-10 slide-in-from-left-1">
                                                            <Select
                                                                value={material.fibreType}
                                                                onValueChange={(value) =>
                                                                    updateMaterial(material.id, { fibreType: value })
                                                                }
                                                            >
                                                                <SelectTrigger className="w-[160px]">
                                                                    <SelectValue placeholder="Select fibre" />
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    <SelectItem value="Cotton">Cotton</SelectItem>
                                                                    <SelectItem value="Organic Cotton">
                                                                        Organic Cotton
                                                                    </SelectItem>
                                                                    <SelectItem value="Polyester">Polyester</SelectItem>
                                                                    <SelectItem value="Recycled Polyester">
                                                                        Recycled Polyester
                                                                    </SelectItem>
                                                                    <SelectItem value="Elastane">Elastane</SelectItem>
                                                                    <SelectItem value="Wool">Wool</SelectItem>
                                                                    <SelectItem value="Linen">Linen</SelectItem>
                                                                </SelectContent>
                                                            </Select>
                                                        </div>
                                                    ) : (
                                                        <div className="space-y-1">
                                                            <div className="flex items-center gap-2">
                                                                <span className="font-medium text-foreground">
                                                                    {material.fibreType || '—'}
                                                                </span>
                                                                {hasIssues && (
                                                                    <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-destructive">
                                                                        Needs review
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <p className="text-xs text-muted-foreground">
                                                                ID #{material.id.padStart(3, '0')}
                                                            </p>
                                                        </div>
                                                    )}
                                                </TableCell>

                                                <TableCell className="align-top">
                                                    {editingMaterial?.id === material.id ? (
                                                        <div className="animate-in fade-in-10 slide-in-from-left-1 delay-75">
                                                            <Input
                                                                type="number"
                                                                min="0"
                                                                max="100"
                                                                value={material.composition}
                                                                onChange={(e) =>
                                                                    updateMaterial(material.id, {
                                                                        composition: Number(e.target.value),
                                                                    })
                                                                }
                                                                className="w-[90px]"
                                                            />
                                                        </div>
                                                    ) : (
                                                        <div className="space-y-1">
                                                            <div className="flex items-baseline gap-2">
                                                                <span className="text-base font-semibold text-foreground">
                                                                    {material.composition}%
                                                                </span>
                                                                <span className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground">
                                                                    of blend
                                                                </span>
                                                            </div>
                                                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                                                                <div
                                                                    className="h-full rounded-full bg-emerald-500 transition-all"
                                                                    style={{ width: `${Math.min(material.composition, 100)}%` }}
                                                                />
                                                            </div>
                                                        </div>
                                                    )}
                                                </TableCell>

                                                <TableCell className="align-top">
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {material.certifications.map((cert) => (
                                                            <Badge
                                                                key={cert}
                                                                variant={getCertificationBadgeVariant(cert)}
                                                                className="rounded-full bg-white text-[11px] capitalize shadow-sm transition hover:scale-105"
                                                            >
                                                                {cert}
                                                            </Badge>
                                                        ))}
                                                    </div>
                                                </TableCell>

                                                <TableCell className="align-top">
                                                    <div className="space-y-1">
                                                        <div className="flex items-center gap-1 text-sm font-medium text-foreground">
                                                            <Globe className="h-3.5 w-3.5 text-muted-foreground" />
                                                            <span className="truncate">
                                                                {material.originCountry || 'Unset'}
                                                            </span>
                                                        </div>
                                                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                                            <Building className="h-3 w-3" />
                                                            <span className="truncate">
                                                                {material.originFacility || '—'}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </TableCell>

                                                <TableCell className="align-top">
                                                    <div className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700">
                                                        <Leaf className="h-3 w-3 text-green-600" />
                                                        <span>{material.recycledPercentage}%</span>
                                                    </div>
                                                </TableCell>

                                                <TableCell className="align-top">
                                                    <div className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-1 text-xs font-medium text-sky-700">
                                                        <Droplets className="h-3 w-3 text-blue-600" />
                                                        <span>{material.waterUsage}</span>
                                                    </div>
                                                </TableCell>

                                                <TableCell className="align-top">
                                                    <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">
                                                        {material.carbonFootprint}
                                                    </span>
                                                </TableCell>

                                                <TableCell className="align-top">
                                                    <div className="flex justify-end gap-1.5">
                                                        {editingMaterial?.id === material.id ? (
                                                            <>
                                                                <Button
                                                                    size="sm"
                                                                    variant="ghost"
                                                                    onClick={() => setEditingMaterial(null)}
                                                                >
                                                                    <CheckCircle className="h-3 w-3 text-emerald-600" />
                                                                </Button>
                                                                <Button
                                                                    size="sm"
                                                                    variant="ghost"
                                                                    onClick={() => setEditingMaterial(null)}
                                                                >
                                                                    <X className="h-3 w-3 text-rose-500" />
                                                                </Button>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Button
                                                                    size="sm"
                                                                    variant="ghost"
                                                                    onClick={() => setEditingMaterial(material)}
                                                                >
                                                                    <Edit3 className="h-3 w-3" />
                                                                </Button>
                                                                <Sheet>
                                                                    <SheetTrigger asChild>
                                                                        <Button
                                                                            size="sm"
                                                                            variant="ghost"
                                                                            onClick={() => setSelectedMaterial(material)}
                                                                        >
                                                                            <Eye className="h-3 w-3" />
                                                                        </Button>
                                                                    </SheetTrigger>
                                                                    <SheetContent className="w-[600px] sm:w-[600px]">
                                                                        <SheetHeader>
                                                                            <SheetTitle className="flex items-center gap-2">
                                                                                <span>Material details</span>
                                                                                {selectedMaterial?.fibreType && (
                                                                                    <Badge
                                                                                        variant="outline"
                                                                                        className="border-emerald-500/40 text-xs text-emerald-700"
                                                                                    >
                                                                                        {selectedMaterial.fibreType}
                                                                                    </Badge>
                                                                                )}
                                                                            </SheetTitle>
                                                                            <SheetDescription>
                                                                                View certificates, AI anomaly hints, and
                                                                                detailed sustainability metrics for this
                                                                                material.
                                                                            </SheetDescription>
                                                                        </SheetHeader>

                                                                        {selectedMaterial && (
                                                                            <div className="mt-6 space-y-6">
                                                                                {/* AI Anomaly Hints */}
                                                                                {getAnomalyHints(selectedMaterial).length > 0 && (
                                                                                    <Alert className="border-amber-200 bg-amber-50/80">
                                                                                        <Sparkles className="h-4 w-4 text-amber-500 animate-pulse" />
                                                                                        <AlertDescription>
                                                                                            <div className="space-y-1">
                                                                                                <div className="font-medium">
                                                                                                    AI insights
                                                                                                </div>
                                                                                                {getAnomalyHints(selectedMaterial).map((hint, index) => (
                                                                                                    <div key={index} className="text-sm">{hint}</div>
                                                                                                ))}
                                                                                            </div>
                                                                                        </AlertDescription>
                                                                                    </Alert>
                                                                                )}

                                                                                {/* Certificate Management */}
                                                                                <div className="space-y-4">
                                                                                    <div className="flex items-center justify-between">
                                                                                        <h3 className="text-lg font-medium">
                                                                                            Certificates
                                                                                        </h3>
                                                                                        <Button
                                                                                            variant="outline"
                                                                                            className="gap-1.5"
                                                                                            onClick={() => fileInputRef.current?.click()}
                                                                                        >
                                                                                            <Upload className="h-4 w-4" />
                                                                                            Upload Certificate
                                                                                        </Button>
                                                                                        <input
                                                                                            ref={fileInputRef}
                                                                                            type="file"
                                                                                            accept=".pdf,.jpg,.png"
                                                                                            className="hidden"
                                                                                            onChange={(e) => handleFileUpload(e, 'certificate')}
                                                                                        />
                                                                                    </div>

                                                                                    {isAiProcessing && (
                                                                                        <div className="space-y-2 rounded-lg border border-dashed border-emerald-200 bg-emerald-50/70 p-3">
                                                                                            <div className="flex items-center gap-2 text-sm text-emerald-900">
                                                                                                <Sparkles className="h-4 w-4 animate-spin" />
                                                                                                AI is extracting certificate
                                                                                                data and validating against
                                                                                                known standards...
                                                                                            </div>
                                                                                            <Progress value={uploadProgress} className="w-full" />
                                                                                        </div>
                                                                                    )}

                                                                                    <ScrollArea className="h-[300px]">
                                                                                        <div className="space-y-3">
                                                                                            {certificates.map((cert) => (
                                                                                                <Card
                                                                                                    key={cert.id}
                                                                                                    className="border border-muted/80 shadow-[0_10px_25px_rgba(15,23,42,0.08)] transition hover:translate-y-0.5 hover:border-emerald-200 hover:shadow-[0_18px_40px_rgba(16,185,129,0.18)]"
                                                                                                >
                                                                                                    <CardContent className="p-4">
                                                                                                        <div className="flex items-start justify-between gap-4">
                                                                                                            <div className="space-y-2">
                                                                                                                <div className="flex items-center gap-2">
                                                                                                                    <Badge variant={getCertificationBadgeVariant(cert.type)}>
                                                                                                                        {cert.type}
                                                                                                                    </Badge>
                                                                                                                    <Badge
                                                                                                                        variant={cert.status === 'valid' ? 'default' : 'destructive'}
                                                                                                                        className="text-xs"
                                                                                                                    >
                                                                                                                        {cert.status}
                                                                                                                    </Badge>
                                                                                                                </div>

                                                                                                                <div className="text-sm">
                                                                                                                    <div className="font-medium">{cert.fileName}</div>
                                                                                                                    <div className="text-muted-foreground">Issuer: {cert.issuer}</div>
                                                                                                                </div>

                                                                                                                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                                                                                                    <div className="flex items-center gap-1">
                                                                                                                        <Calendar className="h-3 w-3" />
                                                                                                                        {cert.validFrom} - {cert.validTo}
                                                                                                                    </div>
                                                                                                                </div>

                                                                                                                <div className="text-xs font-mono text-muted-foreground">
                                                                                                                    IPFS: {cert.ipfsHash}
                                                                                                                </div>
                                                                                                            </div>

                                                                                                            <div className="flex gap-1">
                                                                                                                <Button size="sm" variant="ghost">
                                                                                                                    <FileText className="h-3 w-3" />
                                                                                                                </Button>
                                                                                                                <Button size="sm" variant="ghost">
                                                                                                                    <Download className="h-3 w-3" />
                                                                                                                </Button>
                                                                                                                <Button size="sm" variant="ghost">
                                                                                                                    <Trash2 className="h-3 w-3" />
                                                                                                                </Button>
                                                                                                            </div>
                                                                                                        </div>
                                                                                                    </CardContent>
                                                                                                </Card>
                                                                                            ))}
                                                                                        </div>
                                                                                    </ScrollArea>
                                                                                </div>
                                                                            </div>
                                                                        )}
                                                                    </SheetContent>
                                                                </Sheet>
                                                                <Button
                                                                    size="sm"
                                                                    variant="ghost"
                                                                    onClick={() => deleteMaterial(material.id)}
                                                                >
                                                                    <Trash2 className="h-3 w-3" />
                                                                </Button>
                                                            </>
                                                        )}
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        )
                                    })
                                )}
                            </TableBody>
                        </Table>
                    </ScrollArea>

                    {/* Upload Progress */}
                    {uploadProgress > 0 && uploadProgress < 100 && (
                        <div className="mt-4 space-y-2">
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Upload className="h-4 w-4" />
                                Processing upload...
                            </div>
                            <Progress value={uploadProgress} className="w-full" />
                        </div>
                    )}

                    {/* Summary */}
                    <div className="mt-4 border-t border-border pt-4">
                        <div className="flex items-center justify-between">
                            <div className="text-sm text-muted-foreground">
                                Total Composition:{' '}
                                <span className={isCompositionValid ? 'text-green-600' : 'text-red-600'}>
                                    {totalComposition}%
                                </span>
                            </div>
                            <div className="flex gap-4 text-sm text-muted-foreground">
                                <div>Materials: {materials.length}</div>
                                <div>
                                    Avg. Water:{' '}
                                    {materials.length
                                        ? (
                                            materials.reduce((sum, m) => sum + m.waterUsage, 0) /
                                            materials.length
                                        ).toFixed(2)
                                        : '0'}{' '}
                                    m³/kg
                                </div>
                                <div>
                                    Avg. CO₂:{' '}
                                    {materials.length
                                        ? (
                                            materials.reduce((sum, m) => sum + m.carbonFootprint, 0) /
                                            materials.length
                                        ).toFixed(2)
                                        : '0'}{' '}
                                    kgCO₂e/kg
                                </div>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
