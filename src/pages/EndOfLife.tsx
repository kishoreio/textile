import { useState, useRef } from 'react'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { Badge } from '../components/ui/badge'
import { Progress } from '../components/ui/progress'
import { Slider } from '../components/ui/slider'
import {
    Recycle,
    Upload,
    Download,
    FileText,
    Link,
    Trash2,
    Building2,
    Settings,
    Beaker,
    Gauge,
    Target,
    AlertTriangle,
    CheckCircle,
    ExternalLink,
    Package,
    ArrowRight,
    Leaf
} from 'lucide-react'

type RecyclingType = 'mechanical' | 'chemical' | 'biological' | 'energy-recovery'
type SortingMethod = 'manual' | 'optical' | 'magnetic' | 'density' | 'ai-powered'
type DisposalRoute = 'recycling' | 'composting' | 'incineration' | 'landfill' | 'remanufacturing'

interface EndOfLifeData {
    collectorId: string
    collectorName: string
    sorterId: string
    sorterName: string
    sortingMethod: SortingMethod
    recyclingType: RecyclingType
    recoveryPercentage: number
    outputComposition: OutputMaterial[]
    disposalRoute: DisposalRoute
    batchNumber: string
    certificates: Certificate[]
    linkedBatches: LinkedBatch[]
}

interface OutputMaterial {
    id: string
    material: string
    percentage: number
    quality: 'A' | 'B' | 'C' | 'D'
    destination: string
}

interface Certificate {
    id: string
    type: string
    fileName: string
    ipfsHash: string
    uploadDate: string
    isValid: boolean
}

interface LinkedBatch {
    id: string
    batchNumber: string
    material: string
    percentage: number
    newProductSku: string
    linkDate: string
}

interface CollectorSorter {
    id: string
    name: string
    location: string
    certifications: string[]
    recoveryCapacity: number
}

const mockCollectors: CollectorSorter[] = [
    {
        id: 'COL-001',
        name: 'EcoSort Recycling Ltd.',
        location: 'Amsterdam, Netherlands',
        certifications: ['ISO 14001', 'R2 Certified'],
        recoveryCapacity: 95
    },
    {
        id: 'COL-002',
        name: 'GreenCycle Solutions',
        location: 'Berlin, Germany',
        certifications: ['ISO 14001', 'WEEELABEX'],
        recoveryCapacity: 88
    },
    {
        id: 'COL-003',
        name: 'Circular Materials Inc.',
        location: 'Copenhagen, Denmark',
        certifications: ['Cradle to Cradle', 'ISO 14001'],
        recoveryCapacity: 92
    }
]

const recyclingTypeRanges = {
    mechanical: { min: 70, max: 95, description: 'Physical processing preserves polymer structure' },
    chemical: { min: 85, max: 99, description: 'Chemical breakdown to molecular level' },
    biological: { min: 60, max: 85, description: 'Enzymatic or microbial decomposition' },
    'energy-recovery': { min: 20, max: 50, description: 'Thermal recovery with energy capture' }
}

const mockCertificates: Certificate[] = [
    {
        id: '1',
        type: 'Recycling Certificate',
        fileName: 'recycling_cert_2024.pdf',
        ipfsHash: 'QmYwAPJzv5CZsnA8rdVuv2XbPzF5kS2S7DKhYzW3nE7zZq',
        uploadDate: '2024-01-15',
        isValid: true
    },
    {
        id: '2',
        type: 'Material Recovery Facility Certificate',
        fileName: 'mrf_certificate.pdf',
        ipfsHash: 'QmPzF5kS2S7DKhYzW3nE7zZqYwAPJzv5CZsnA8rdVuv2Xb',
        uploadDate: '2024-01-10',
        isValid: true
    }
]

export function EndOfLifePage() {
    const [eolData, setEolData] = useState<EndOfLifeData>({
        collectorId: '',
        collectorName: '',
        sorterId: '',
        sorterName: '',
        sortingMethod: 'optical',
        recyclingType: 'mechanical',
        recoveryPercentage: 75,
        outputComposition: [],
        disposalRoute: 'recycling',
        batchNumber: '',
        certificates: mockCertificates,
        linkedBatches: []
    })

    const [uploadProgress, setUploadProgress] = useState(0)
    const [isUploading, setIsUploading] = useState(false)
    const [newMaterial, setNewMaterial] = useState<Partial<OutputMaterial>>({
        material: '',
        percentage: 0,
        quality: 'A',
        destination: ''
    })
    const [newLinkedBatch, setNewLinkedBatch] = useState<Partial<LinkedBatch>>({
        batchNumber: '',
        material: '',
        percentage: 0,
        newProductSku: ''
    })

    const fileInputRef = useRef<HTMLInputElement>(null)

    // Validation for recovery percentage based on recycling type
    const isRecoveryValid = () => {
        const range = recyclingTypeRanges[eolData.recyclingType]
        return eolData.recoveryPercentage >= range.min && eolData.recoveryPercentage <= range.max
    }

    // Calculate circularity score
    const calculateCircularityScore = (): number => {
        const baseScore = eolData.recoveryPercentage
        const qualityBonus = eolData.outputComposition.reduce((sum, material) => {
            const qualityPoints = { A: 10, B: 7, C: 4, D: 1 }
            return sum + (qualityPoints[material.quality] * material.percentage / 100)
        }, 0)
        const recyclingBonus = eolData.recyclingType === 'mechanical' ? 10 :
            eolData.recyclingType === 'chemical' ? 15 : 5

        return Math.min(100, baseScore + qualityBonus + recyclingBonus)
    }

    const circularityScore = calculateCircularityScore()

    const handleCollectorSelect = (collectorId: string) => {
        const collector = mockCollectors.find(c => c.id === collectorId)
        if (collector) {
            setEolData({
                ...eolData,
                collectorId,
                collectorName: collector.name,
                sorterId: collectorId, // Assuming same entity for sorter
                sorterName: collector.name
            })
        }
    }

    const addOutputMaterial = () => {
        if (!newMaterial.material || !newMaterial.percentage || !newMaterial.destination) {
            return
        }

        const material: OutputMaterial = {
            id: String(Date.now()),
            material: newMaterial.material!,
            percentage: newMaterial.percentage!,
            quality: newMaterial.quality!,
            destination: newMaterial.destination!
        }

        setEolData({
            ...eolData,
            outputComposition: [...eolData.outputComposition, material]
        })

        setNewMaterial({
            material: '',
            percentage: 0,
            quality: 'A',
            destination: ''
        })
    }

    const removeOutputMaterial = (materialId: string) => {
        setEolData({
            ...eolData,
            outputComposition: eolData.outputComposition.filter(m => m.id !== materialId)
        })
    }

    const addLinkedBatch = () => {
        if (!newLinkedBatch.batchNumber || !newLinkedBatch.material || !newLinkedBatch.newProductSku) {
            return
        }

        const linkedBatch: LinkedBatch = {
            id: String(Date.now()),
            batchNumber: newLinkedBatch.batchNumber!,
            material: newLinkedBatch.material!,
            percentage: newLinkedBatch.percentage!,
            newProductSku: newLinkedBatch.newProductSku!,
            linkDate: new Date().toISOString().split('T')[0]
        }

        setEolData({
            ...eolData,
            linkedBatches: [...eolData.linkedBatches, linkedBatch]
        })

        setNewLinkedBatch({
            batchNumber: '',
            material: '',
            percentage: 0,
            newProductSku: ''
        })
    }

    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        if (!file) return

        setIsUploading(true)
        setUploadProgress(0)

        const interval = setInterval(() => {
            setUploadProgress(prev => {
                if (prev >= 100) {
                    clearInterval(interval)
                    setIsUploading(false)
                    // Add certificate to list
                    const newCert: Certificate = {
                        id: String(Date.now()),
                        type: 'Custom Certificate',
                        fileName: file.name,
                        ipfsHash: `Qm${Math.random().toString(36).substr(2, 44)}`,
                        uploadDate: new Date().toISOString().split('T')[0],
                        isValid: true
                    }
                    setEolData({
                        ...eolData,
                        certificates: [...eolData.certificates, newCert]
                    })
                    return 100
                }
                return prev + 5
            })
        }, 100)
    }

    const getCircularityColor = (score: number) => {
        if (score >= 80) return 'text-green-600'
        if (score >= 60) return 'text-yellow-600'
        return 'text-red-600'
    }

    const getCircularityGrade = (score: number) => {
        if (score >= 90) return 'A+'
        if (score >= 80) return 'A'
        if (score >= 70) return 'B'
        if (score >= 60) return 'C'
        return 'D'
    }

    const getQualityColor = (quality: string) => {
        switch (quality) {
            case 'A': return 'bg-green-500'
            case 'B': return 'bg-blue-500'
            case 'C': return 'bg-yellow-500'
            case 'D': return 'bg-red-500'
            default: return 'bg-gray-500'
        }
    }

    const totalComposition = eolData.outputComposition.reduce((sum, material) => sum + material.percentage, 0)
    const selectedCollector = mockCollectors.find(c => c.id === eolData.collectorId)
    const range = recyclingTypeRanges[eolData.recyclingType]

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-lg font-medium text-foreground">End-of-Life & Circularity</h1>
                    <p className="text-sm text-muted-foreground">Manage product end-of-life processing and circular material flows</p>
                </div>

                <div className="flex items-center gap-1">
                    <Badge variant="outline" className="flex items-center gap-1 text-xs">
                        <Target className="h-3 w-3" />
                        Circularity: {circularityScore.toFixed(0)}/100
                    </Badge>
                    <Badge
                        variant={isRecoveryValid() ? 'default' : 'destructive'}
                        className="flex items-center gap-1 text-xs"
                    >
                        {isRecoveryValid() ? <CheckCircle className="h-3 w-3" /> : <AlertTriangle className="h-3 w-3" />}
                        Recovery: {eolData.recoveryPercentage}%
                    </Badge>
                </div>
            </div>

            {/* Recovery Validation Alert */}
            {!isRecoveryValid() && (
                <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4 text-sm">
                    <div className="flex items-center gap-2 text-destructive">
                        <AlertTriangle className="h-4 w-4" />
                        <span className="font-medium">Recovery percentage out of range</span>
                    </div>
                    <div className="text-sm text-muted-foreground mt-1">
                        {eolData.recyclingType} recycling should have recovery between {range.min}% - {range.max}%
                    </div>
                </div>
            )}

            {/* Main Content */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Form */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Collector/Sorter Information */}
                    <div className="rounded-lg border bg-card">
                        <div className="flex flex-col space-y-1.5 p-6">
                            <div className="flex items-center gap-2 text-base font-medium">
                                <Building2 className="h-4 w-4" />
                                Collector & Sorter
                            </div>
                            <p className="text-sm text-muted-foreground">Select collection and sorting facilities</p>
                        </div>
                        <div className="p-6 pt-0 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="collector">Collector/Sorter ID</Label>
                                    <Select value={eolData.collectorId} onValueChange={handleCollectorSelect}>
                                        <SelectTrigger id="collector" className="bg-white">
                                            <SelectValue placeholder="Select collector" />
                                        </SelectTrigger>
                                        <SelectContent className="bg-white">
                                            {mockCollectors.map((collector) => (
                                                <SelectItem key={collector.id} value={collector.id}>
                                                    <div className="flex items-center gap-2">
                                                        <Building2 className="h-4 w-4" />
                                                        <div>
                                                            <div className="font-medium">{collector.id}</div>
                                                            <div className="text-xs text-muted-foreground">{collector.name}</div>
                                                        </div>
                                                    </div>
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {selectedCollector && (
                                        <div className="text-sm text-muted-foreground">
                                            {selectedCollector.name}, {selectedCollector.location}
                                        </div>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="sorting-method">Sorting Method</Label>
                                    <Select
                                        value={eolData.sortingMethod}
                                        onValueChange={(value: SortingMethod) => setEolData({ ...eolData, sortingMethod: value })}
                                    >
                                        <SelectTrigger id="sorting-method" className="bg-white">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent className="bg-white">
                                            <SelectItem value="manual">Manual Sorting</SelectItem>
                                            <SelectItem value="optical">Optical Sorting</SelectItem>
                                            <SelectItem value="magnetic">Magnetic Separation</SelectItem>
                                            <SelectItem value="density">Density Separation</SelectItem>
                                            <SelectItem value="ai-powered">AI-Powered Sorting</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            {selectedCollector && (
                                <div className="flex flex-wrap gap-1">
                                    {selectedCollector.certifications.map((cert) => (
                                        <Badge key={cert} variant="outline" className="text-xs">
                                            {cert}
                                        </Badge>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Recycling Process */}
                    <div className="rounded-lg border bg-card">
                        <div className="flex flex-col space-y-1.5 p-6">
                            <div className="flex items-center gap-2 text-base font-medium">
                                <Settings className="h-4 w-4" />
                                Recycling Process
                            </div>
                            <p className="text-sm text-muted-foreground">Define recycling method and recovery parameters</p>
                        </div>
                        <div className="p-6 pt-0 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="recycling-type">Recycling Type</Label>
                                    <Select
                                        value={eolData.recyclingType}
                                        onValueChange={(value: RecyclingType) => setEolData({ ...eolData, recyclingType: value })}
                                    >
                                        <SelectTrigger id="recycling-type" className="bg-white">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent className="bg-white">
                                            <SelectItem value="mechanical">
                                                <div className="flex items-center gap-2">
                                                    <Settings className="h-4 w-4" />
                                                    Mechanical Recycling
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="chemical">
                                                <div className="flex items-center gap-2">
                                                    <Beaker className="h-4 w-4" />
                                                    Chemical Recycling
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="biological">
                                                <div className="flex items-center gap-2">
                                                    <Leaf className="h-4 w-4" />
                                                    Biological Recycling
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="energy-recovery">
                                                <div className="flex items-center gap-2">
                                                    <Gauge className="h-4 w-4" />
                                                    Energy Recovery
                                                </div>
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <div className="text-xs text-muted-foreground">
                                        {range.description}
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="disposal-route">Disposal Route</Label>
                                    <Select
                                        value={eolData.disposalRoute}
                                        onValueChange={(value: DisposalRoute) => setEolData({ ...eolData, disposalRoute: value })}
                                    >
                                        <SelectTrigger id="disposal-route" className="bg-white">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent className="bg-white">
                                            <SelectItem value="recycling">Recycling</SelectItem>
                                            <SelectItem value="composting">Composting</SelectItem>
                                            <SelectItem value="incineration">Incineration</SelectItem>
                                            <SelectItem value="landfill">Landfill</SelectItem>
                                            <SelectItem value="remanufacturing">Remanufacturing</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center">
                                    <Label className="w-1/4">Recovery Percentage</Label>
                                    <div className={`text-lg font-semibold ${isRecoveryValid() ? 'text-green-600' : 'text-red-600'} ml-auto`}>
                                        {eolData.recoveryPercentage}%
                                    </div>
                                </div>
                                <Slider
                                    value={[eolData.recoveryPercentage]}
                                    onValueChange={(value) => setEolData({ ...eolData, recoveryPercentage: value[0] })}
                                    max={100}
                                    step={1}
                                    className="w-full"
                                />
                                <div className="flex justify-between text-xs text-muted-foreground">
                                    <span>Valid range: {range.min}% - {range.max}%</span>
                                    <span className={isRecoveryValid() ? 'text-green-600' : 'text-red-600'}>
                                        {isRecoveryValid() ? 'Valid' : 'Out of range'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Output Composition */}
                    <div className="rounded-lg border bg-card">
                        <div className="flex flex-col space-y-1.5 p-6">
                            <div className="flex items-center gap-2 text-base font-medium">
                                <Package className="h-4 w-4" />
                                Output Composition
                            </div>
                            <p className="text-sm text-muted-foreground">Define recovered materials and their quality grades</p>
                        </div>
                        <div className="p-6 pt-0 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="material-name">Material</Label>
                                    <Input
                                        id="material-name"
                                        placeholder="e.g., Cotton fiber"
                                        value={newMaterial.material}
                                        onChange={(e) => setNewMaterial({ ...newMaterial, material: e.target.value })}
                                        className="bg-white"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="material-percentage">Percentage</Label>
                                    <Input
                                        id="material-percentage"
                                        type="number"
                                        min="0"
                                        max="100"
                                        value={newMaterial.percentage || ''}
                                        onChange={(e) => setNewMaterial({ ...newMaterial, percentage: Number(e.target.value) })}
                                        className="bg-white"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="material-quality">Quality</Label>
                                    <Select
                                        value={newMaterial.quality}
                                        onValueChange={(value: 'A' | 'B' | 'C' | 'D') => setNewMaterial({ ...newMaterial, quality: value })}
                                    >
                                        <SelectTrigger id="material-quality" className="bg-white">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent className="bg-white">
                                            <SelectItem value="A">Grade A (Premium)</SelectItem>
                                            <SelectItem value="B">Grade B (Good)</SelectItem>
                                            <SelectItem value="C">Grade C (Standard)</SelectItem>
                                            <SelectItem value="D">Grade D (Basic)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="material-destination">Destination</Label>
                                    <Input
                                        id="material-destination"
                                        placeholder="e.g., Textile mill"
                                        value={newMaterial.destination}
                                        onChange={(e) => setNewMaterial({ ...newMaterial, destination: e.target.value })}
                                        className="bg-white"
                                    />
                                </div>
                            </div>

                            <Button onClick={addOutputMaterial} disabled={!newMaterial.material || !newMaterial.percentage || !newMaterial.destination} size="sm">
                                Add Material
                            </Button>

                            {eolData.outputComposition.length > 0 && (
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <span className="font-medium">Material Breakdown</span>
                                        <span className={`text-sm ${totalComposition === 100 ? 'text-green-600' : 'text-orange-600'}`}>
                                            Total: {totalComposition}%
                                        </span>
                                    </div>

                                    {eolData.outputComposition.map((material) => (
                                        <div key={material.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-3 h-3 rounded-full ${getQualityColor(material.quality)}`} />
                                                <div>
                                                    <div className="font-medium">{material.material}</div>
                                                    <div className="text-sm text-muted-foreground">
                                                        {material.percentage}% • Grade {material.quality} • {material.destination}
                                                    </div>
                                                </div>
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => removeOutputMaterial(material.id)}
                                            >
                                                <Trash2 className="h-3 w-3" />
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Batch Linkage */}
                    <div className="rounded-lg border bg-card">
                        <div className="flex flex-col space-y-1.5 p-6">
                            <div className="flex items-center gap-2 text-base font-medium">
                                <Link className="h-4 w-4" />
                                Batch Linkage to New Raw Materials
                            </div>
                            <p className="text-sm text-muted-foreground">Link recovered materials to new production batches</p>
                        </div>
                        <div className="p-6 pt-0 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="batch-number">Batch Number</Label>
                                    <Input
                                        id="batch-number"
                                        placeholder="e.g., RM-2024-001"
                                        value={newLinkedBatch.batchNumber}
                                        onChange={(e) => setNewLinkedBatch({ ...newLinkedBatch, batchNumber: e.target.value })}
                                        className="bg-white"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="batch-material">Material</Label>
                                    <Input
                                        id="batch-material"
                                        placeholder="Material type"
                                        value={newLinkedBatch.material}
                                        onChange={(e) => setNewLinkedBatch({ ...newLinkedBatch, material: e.target.value })}
                                        className="bg-white"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="batch-percentage">% Used</Label>
                                    <Input
                                        id="batch-percentage"
                                        type="number"
                                        min="0"
                                        max="100"
                                        value={newLinkedBatch.percentage || ''}
                                        onChange={(e) => setNewLinkedBatch({ ...newLinkedBatch, percentage: Number(e.target.value) })}
                                        className="bg-white"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="new-product-sku">New Product SKU</Label>
                                    <Input
                                        id="new-product-sku"
                                        placeholder="e.g., TEX-2024-456"
                                        value={newLinkedBatch.newProductSku}
                                        onChange={(e) => setNewLinkedBatch({ ...newLinkedBatch, newProductSku: e.target.value })}
                                        className="bg-white"
                                    />
                                </div>
                            </div>

                            <Button onClick={addLinkedBatch} disabled={!newLinkedBatch.batchNumber || !newLinkedBatch.material || !newLinkedBatch.newProductSku} size="sm">
                                Link Batch
                            </Button>

                            {eolData.linkedBatches.length > 0 && (
                                <div className="space-y-3">
                                    <div className="font-medium">Linked Batches</div>
                                    {eolData.linkedBatches.map((batch) => (
                                        <div key={batch.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50">
                                            <div className="flex items-center gap-3">
                                                <ArrowRight className="h-4 w-4 text-muted-foreground" />
                                                <div>
                                                    <div className="font-medium">{batch.batchNumber} → {batch.newProductSku}</div>
                                                    <div className="text-sm text-muted-foreground">
                                                        {batch.material} • {batch.percentage}% • {batch.linkDate}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Column - Widgets */}
                <div className="space-y-6">
                    {/* Circularity Dial */}
                    <div className="rounded-lg border bg-card">
                        <div className="flex flex-col space-y-1.5 p-6">
                            <div className="flex items-center gap-2 text-base font-medium">
                                <Target className="h-4 w-4" />
                                Circularity Score
                            </div>
                        </div>
                        <div className="p-6 pt-0">
                            <div className="space-y-4">
                                {/* Circular Progress Dial */}
                                <div className="relative w-32 h-32 mx-auto">
                                    <div className="w-32 h-32 rounded-full border-8 border-gray-200 relative">
                                        <div
                                            className={`absolute inset-0 rounded-full border-8 border-t-transparent border-r-transparent transition-all duration-500`}
                                            style={{
                                                transform: `rotate(${(circularityScore / 100) * 360}deg)`,
                                                borderLeftColor: circularityScore >= 80 ? '#16a34a' : circularityScore >= 60 ? '#eab308' : '#dc2626',
                                                borderBottomColor: circularityScore >= 80 ? '#16a34a' : circularityScore >= 60 ? '#eab308' : '#dc2626'
                                            }}
                                        />
                                        <div className="absolute inset-4 rounded-full bg-card flex items-center justify-center">
                                            <div className="text-center">
                                                <div className={`text-2xl font-bold ${getCircularityColor(circularityScore)}`}>
                                                    {circularityScore.toFixed(0)}
                                                </div>
                                                <div className="text-xs text-muted-foreground">/ 100</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="text-center space-y-2">
                                    <Badge variant="outline" className={`text-sm ${getCircularityColor(circularityScore)}`}>
                                        Grade {getCircularityGrade(circularityScore)}
                                    </Badge>
                                    <div className="text-xs text-muted-foreground">
                                        Based on recovery rate, material quality, and recycling method
                                    </div>
                                </div>

                                {/* Score Breakdown */}
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Base Recovery:</span>
                                        <span>{eolData.recoveryPercentage}%</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Quality Bonus:</span>
                                        <span>+{(circularityScore - eolData.recoveryPercentage).toFixed(0)}</span>
                                    </div>
                                    <div className="flex justify-between font-medium">
                                        <span>Total Score:</span>
                                        <span className={getCircularityColor(circularityScore)}>{circularityScore.toFixed(0)}/100</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Certificate Uploader */}
                    <div className="rounded-lg border bg-card">
                        <div className="flex flex-col space-y-1.5 p-6">
                            <div className="flex items-center gap-2 text-base font-medium">
                                <Upload className="h-4 w-4" />
                                Certificates (IPFS)
                            </div>
                            <p className="text-sm text-muted-foreground">Upload recycling and processing certificates</p>
                        </div>
                        <div className="p-6 pt-0 space-y-4">
                            <Button
                                variant="outline"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={isUploading}
                                className="w-full"
                                size="sm"
                            >
                                <Upload className="h-4 w-4 mr-2" />
                                {isUploading ? 'Uploading...' : 'Upload Certificate'}
                            </Button>

                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".pdf,.jpg,.png,.jpeg"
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

                            {/* Certificate List */}
                            <div className="space-y-2">
                                <Label className="text-sm">Uploaded Certificates</Label>
                                {eolData.certificates.map((cert) => (
                                    <div key={cert.id} className="rounded-lg p-3 space-y-2 hover:bg-muted/50">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <FileText className="h-4 w-4" />
                                                <span className="text-sm font-medium">{cert.type}</span>
                                            </div>
                                            <Badge variant={cert.isValid ? 'default' : 'destructive'} className="text-xs">
                                                {cert.isValid ? 'Valid' : 'Invalid'}
                                            </Badge>
                                        </div>

                                        <div className="text-xs text-muted-foreground space-y-1">
                                            <div>File: {cert.fileName}</div>
                                            <div>Uploaded: {cert.uploadDate}</div>
                                            <div className="font-mono">IPFS: {cert.ipfsHash.slice(0, 20)}...</div>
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
                            </div>
                        </div>
                    </div>

                    {/* Process Summary */}
                    <div className="rounded-lg border bg-card">
                        <div className="flex flex-col space-y-1.5 p-6">
                            <div className="flex items-center gap-2 text-base font-medium">
                                <Recycle className="h-4 w-4" />
                                Process Summary
                            </div>
                        </div>
                        <div className="p-6 pt-0 space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">Recycling Method</span>
                                <Badge variant="outline" className="capitalize text-xs">
                                    {eolData.recyclingType}
                                </Badge>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">Sorting Method</span>
                                <span className="text-sm capitalize">{eolData.sortingMethod}</span>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">Recovery Rate</span>
                                <span className={`text-sm font-medium ${isRecoveryValid() ? 'text-green-600' : 'text-red-600'}`}>
                                    {eolData.recoveryPercentage}%
                                </span>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">Output Materials</span>
                                <span className="text-sm font-medium">{eolData.outputComposition.length}</span>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">Linked Batches</span>
                                <span className="text-sm font-medium">{eolData.linkedBatches.length}</span>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">Certificates</span>
                                <span className="text-sm font-medium">{eolData.certificates.length}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-2">
                <Button variant="outline" size="sm">Save Process</Button>
                <Button disabled={!isRecoveryValid() || totalComposition !== 100} size="sm">
                    Complete End-of-Life Processing
                </Button>
            </div>
        </div>
    )
}
