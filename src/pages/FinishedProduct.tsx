import { useState } from 'react'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { Badge } from '../components/ui/badge'
import { Checkbox } from '../components/ui/checkbox'
import { Popover, PopoverContent, PopoverTrigger } from '../components/ui/popover'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '../components/ui/hover-card'
import { Slider } from '../components/ui/slider'
import {
    Package,
    Share2,
    QrCode,
    Recycle,
    Droplets,
    Thermometer,
    Target,
    DollarSign,
    TrendingUp,
    Award,
    Sparkles,
    Download,
    Copy,
    BarChart3,
    Shield,
    Star,
} from 'lucide-react'
import QRCode from 'react-qr-code'

interface FinishedProductData {
    sku: string
    gtin: string
    productName: string
    recyclabilityScore: number
    packaging: PackagingData
    pefInputs: PEFInputs
    ecoLabels: EcoLabel[]
}

interface PackagingData {
    type: string
    recycledContent: number // percentage
    weight: number // grams
    materials: string[]
}

interface PEFInputs {
    carbonFootprint: number // kgCO2eq
    waterFootprint: number // L
    landUse: number // m2
    fossilDepletion: number // MJ
}

interface EcoLabel {
    id: string
    name: string
    certified: boolean
    score: number
    category: 'environmental' | 'social' | 'quality'
}

interface ImpactData {
    climate: number // 0-100 (lower is better)
    water: number // 0-100 (lower is better)
    toxicity: number // 0-100 (lower is better)
    circularity: number // 0-100 (higher is better)
}

interface CostPerformanceData {
    productionCost: number
    marketPrice: number
    profitMargin: number
    sustainabilityPremium: number
}

const mockEcoLabels: EcoLabel[] = [
    { id: '1', name: 'GOTS', certified: true, score: 95, category: 'environmental' },
    { id: '2', name: 'OEKO-TEX', certified: true, score: 88, category: 'environmental' },
    { id: '3', name: 'Fair Trade', certified: false, score: 0, category: 'social' },
    { id: '4', name: 'Cradle to Cradle', certified: false, score: 0, category: 'environmental' },
    { id: '5', name: 'EU Ecolabel', certified: true, score: 82, category: 'environmental' }
]

export function FinishedProductPage() {
    const [productData, setProductData] = useState<FinishedProductData>({
        sku: '',
        gtin: '',
        productName: '',
        recyclabilityScore: 0,
        packaging: {
            type: '',
            recycledContent: 0,
            weight: 0,
            materials: []
        },
        pefInputs: {
            carbonFootprint: 0,
            waterFootprint: 0,
            landUse: 0,
            fossilDepletion: 0
        },
        ecoLabels: mockEcoLabels
    })

    const [costPerformance] = useState<CostPerformanceData>({
        productionCost: 25.50,
        marketPrice: 65.00,
        profitMargin: 60.8,
        sustainabilityPremium: 15.2
    })

    const [isAiProcessing, setIsAiProcessing] = useState(false)
    const [aiSuggestion, setAiSuggestion] = useState<number | null>(null)

    // Calculate impact data based on PEF inputs
    const calculateImpactData = (): ImpactData => {
        // Normalize values to 0-100 scale (mock calculation)
        return {
            climate: Math.min((productData.pefInputs.carbonFootprint / 20) * 100, 100),
            water: Math.min((productData.pefInputs.waterFootprint / 1000) * 100, 100),
            toxicity: Math.max(0, 100 - (productData.recyclabilityScore * 0.8)),
            circularity: productData.recyclabilityScore
        }
    }

    const impactData = calculateImpactData()

    // AI Assist for recyclability scoring
    const suggestRecyclabilityScore = () => {
        setIsAiProcessing(true)

        // Simulate AI processing
        setTimeout(() => {
            // Mock AI calculation based on product composition
            const baseScore = 75 // Base recyclability
            const packagingBonus = productData.packaging.recycledContent > 50 ? 10 : 0
            const ecoLabelBonus = productData.ecoLabels.filter(label => label.certified).length * 3
            const suggested = Math.min(baseScore + packagingBonus + ecoLabelBonus, 100)

            setAiSuggestion(suggested)
            setIsAiProcessing(false)
        }, 2000)
    }

    const applyAiSuggestion = () => {
        if (aiSuggestion !== null) {
            setProductData({ ...productData, recyclabilityScore: aiSuggestion })
            setAiSuggestion(null)
        }
    }

    const getScoreColor = (score: number) => {
        if (score >= 80) return 'text-green-600'
        if (score >= 60) return 'text-yellow-600'
        return 'text-red-600'
    }

    const getScoreGrade = (score: number) => {
        if (score >= 90) return 'A+'
        if (score >= 80) return 'A'
        if (score >= 70) return 'B'
        if (score >= 60) return 'C'
        return 'D'
    }

    const handleEcoLabelToggle = (labelId: string, certified: boolean) => {
        const updatedLabels = productData.ecoLabels.map(label =>
            label.id === labelId ? { ...label, certified } : label
        )
        setProductData({ ...productData, ecoLabels: updatedLabels })
    }

    const sharePassport = () => {
        // Mock share functionality
        navigator.clipboard.writeText(`https://dpp.company/passport/${productData.sku}`)
    }

    const downloadPassport = () => {
        // Mock download functionality
        console.log('Downloading passport...')
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-lg font-medium text-foreground">Finished Product (Tier 0)</h1>
                    <p className="text-sm text-muted-foreground">Final product passport with impact assessment and eco-labels</p>
                </div>

                <div className="flex items-center gap-1">
                    <Badge variant="outline" className="flex items-center gap-1 text-xs">
                        <Package className="h-3 w-3" />
                        Product Passport Ready
                    </Badge>

                    <Popover>
                        <PopoverTrigger asChild>
                            <Button variant="outline" size="sm">
                                <Share2 className="h-4 w-4 mr-2" />
                                Share Passport
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-80">
                            <div className="space-y-3">
                                <h4 className="font-medium">Share Product Passport</h4>
                                <div className="flex gap-2">
                                    <Button size="sm" onClick={sharePassport}>
                                        <Copy className="h-3 w-3 mr-1" />
                                        Copy Link
                                    </Button>
                                    <Button size="sm" variant="outline">
                                        <QrCode className="h-3 w-3 mr-1" />
                                        QR Code
                                    </Button>
                                    <Button size="sm" variant="outline" onClick={downloadPassport}>
                                        <Download className="h-3 w-3 mr-1" />
                                        PDF
                                    </Button>
                                </div>
                            </div>
                        </PopoverContent>
                    </Popover>
                </div>
            </div>

            {/* Main Content */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Form */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Product Information */}
                    <div className="rounded-lg border bg-card">
                        <div className="flex flex-col space-y-1.5 p-6">
                            <div className="flex items-center gap-2 text-base font-medium">
                                <Package className="h-4 w-4" />
                                Product Information
                            </div>
                            <p className="text-sm text-muted-foreground">Enter SKU/GTIN and product details</p>
                        </div>
                        <div className="p-6 pt-0 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="sku">SKU</Label>
                                    <Input id="sku" placeholder="Product SKU" value={productData.sku} onChange={e => setProductData({ ...productData, sku: e.target.value })} className="bg-white" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="gtin">GTIN</Label>
                                    <Input id="gtin" placeholder="14-digit GTIN" value={productData.gtin} onChange={e => setProductData({ ...productData, gtin: e.target.value })} className="bg-white" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="product-name">Product Name</Label>
                                    <Input id="product-name" placeholder="Product name" value={productData.productName} onChange={e => setProductData({ ...productData, productName: e.target.value })} className="bg-white" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Recyclability Score with AI Assist */}
                    <div className="rounded-lg border bg-card">
                        <div className="flex flex-col space-y-1.5 p-6">
                            <div className="flex items-center gap-2 text-base font-medium">
                                <Recycle className="h-4 w-4" />
                                Recyclability Score
                            </div>
                            <p className="text-sm text-muted-foreground">Set recyclability score or get AI suggestion based on composition</p>
                        </div>
                        <div className="p-6 pt-0 space-y-4">
                            <div className="flex items-center gap-4">
                                <div className="flex-1">
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <Label>Score (0-100)</Label>
                                            <div className={`text-sm font-medium ${getScoreColor(productData.recyclabilityScore)}`}>
                                                {productData.recyclabilityScore}/100 ({getScoreGrade(productData.recyclabilityScore)})
                                            </div>
                                        </div>
                                        <Slider
                                            value={[productData.recyclabilityScore]}
                                            onValueChange={(value) => setProductData({ ...productData, recyclabilityScore: value[0] })}
                                            max={100}
                                            step={1}
                                            className="w-full"
                                        />
                                    </div>
                                </div>

                                {/* Removed AI Suggest button */}
                            </div>
                        </div>
                    </div>

                    {/* Packaging */}
                    <div className="rounded-lg border bg-card">
                        <div className="flex flex-col space-y-1.5 p-6">
                            <div className="flex items-center gap-2 text-base font-medium">
                                <Package className="h-4 w-4" />
                                Packaging
                            </div>
                            <p className="text-sm text-muted-foreground">Track packaging type, recycled content, and weight</p>
                        </div>
                        <div className="p-6 pt-0 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="packaging-type">Type</Label>
                                    <Select
                                        value={productData.packaging.type}
                                        onValueChange={(value) => setProductData({
                                            ...productData,
                                            packaging: { ...productData.packaging, type: value }
                                        })}
                                    >
                                        <SelectTrigger id="packaging-type" className="bg-white">
                                            <SelectValue placeholder="Select type" />
                                        </SelectTrigger>
                                        <SelectContent className="bg-white">
                                            <SelectItem value="cardboard">Cardboard Box</SelectItem>
                                            <SelectItem value="plastic-bag">Plastic Bag</SelectItem>
                                            <SelectItem value="paper-bag">Paper Bag</SelectItem>
                                            <SelectItem value="reusable">Reusable Container</SelectItem>
                                            <SelectItem value="minimal">Minimal Packaging</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="recycled-content">% Recycled Content</Label>
                                    <Input
                                        id="recycled-content"
                                        type="number"
                                        min="0"
                                        max="100"
                                        value={productData.packaging.recycledContent || ''}
                                        onChange={(e) => setProductData({
                                            ...productData,
                                            packaging: { ...productData.packaging, recycledContent: Number(e.target.value) }
                                        })}
                                        className="bg-white"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="packaging-weight">Weight (grams)</Label>
                                    <Input
                                        id="packaging-weight"
                                        type="number"
                                        min="0"
                                        value={productData.packaging.weight || ''}
                                        onChange={(e) => setProductData({
                                            ...productData,
                                            packaging: { ...productData.packaging, weight: Number(e.target.value) }
                                        })}
                                        className="bg-white"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* PEF Inputs */}
                    <div className="rounded-lg border bg-card">
                        <div className="flex flex-col space-y-1.5 p-6">
                            <div className="flex items-center gap-2 text-base font-medium">
                                <BarChart3 className="h-4 w-4" />
                                PEF Environmental Inputs
                            </div>
                            <p className="text-sm text-muted-foreground">Product Environmental Footprint data</p>
                        </div>
                        <div className="p-6 pt-0 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="carbon-footprint">Carbon Footprint (kgCO₂eq)</Label>
                                    <Input
                                        id="carbon-footprint"
                                        type="number"
                                        min="0"
                                        step="0.1"
                                        value={productData.pefInputs.carbonFootprint || ''}
                                        onChange={(e) => setProductData({
                                            ...productData,
                                            pefInputs: { ...productData.pefInputs, carbonFootprint: Number(e.target.value) }
                                        })}
                                        className="bg-white"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="water-footprint">Water Footprint (L)</Label>
                                    <Input
                                        id="water-footprint"
                                        type="number"
                                        min="0"
                                        value={productData.pefInputs.waterFootprint || ''}
                                        onChange={(e) => setProductData({
                                            ...productData,
                                            pefInputs: { ...productData.pefInputs, waterFootprint: Number(e.target.value) }
                                        })}
                                        className="bg-white"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="land-use">Land Use (m²)</Label>
                                    <Input
                                        id="land-use"
                                        type="number"
                                        min="0"
                                        step="0.1"
                                        value={productData.pefInputs.landUse || ''}
                                        onChange={(e) => setProductData({
                                            ...productData,
                                            pefInputs: { ...productData.pefInputs, landUse: Number(e.target.value) }
                                        })}
                                        className="bg-white"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="fossil-depletion">Fossil Depletion (MJ)</Label>
                                    <Input
                                        id="fossil-depletion"
                                        type="number"
                                        min="0"
                                        step="0.1"
                                        value={productData.pefInputs.fossilDepletion || ''}
                                        onChange={(e) => setProductData({
                                            ...productData,
                                            pefInputs: { ...productData.pefInputs, fossilDepletion: Number(e.target.value) }
                                        })}
                                        className="bg-white"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Eco-Labels */}
                    <div className="rounded-lg border bg-card">
                        <div className="flex flex-col space-y-1.5 p-6">
                            <div className="flex items-center gap-2 text-base font-medium">
                                <Award className="h-4 w-4" />
                                Eco-Labels & Certifications
                            </div>
                            <p className="text-sm text-muted-foreground">Select applicable environmental and social certifications</p>
                        </div>
                        <div className="p-6 pt-0 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {productData.ecoLabels.map((label) => (
                                    <div key={label.id} className="flex items-center justify-between p-3 border border-border rounded-lg hover:bg-muted/50">
                                        <div className="flex items-center space-x-3">
                                            <Checkbox
                                                id={label.id}
                                                checked={label.certified}
                                                onCheckedChange={(checked) => handleEcoLabelToggle(label.id, !!checked)}
                                            />
                                            <div>
                                                <Label htmlFor={label.id} className="font-medium">{label.name}</Label>
                                                <div className="text-xs text-muted-foreground capitalize">{label.category}</div>
                                            </div>
                                        </div>
                                        {label.certified && (
                                            <Badge variant="default" className="text-xs">
                                                {label.score}/100
                                            </Badge>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column - Widgets */}
                <div className="space-y-6">
                    {/* Passport Card */}
                    <div className="rounded-lg border bg-card">
                        <div className="flex flex-col space-y-1.5 p-6">
                            <div className="flex items-center gap-2 text-base font-medium">
                                <QrCode className="h-4 w-4" />
                                Digital Product Passport
                            </div>
                        </div>
                        <div className="p-6 pt-0 space-y-4">
                            <div className="border-2 border-dashed border-border rounded-lg p-4 text-center space-y-3">
                                <div className="w-40 h-40 bg-muted rounded-lg mx-auto flex items-center justify-center">
                                    <QRCode
                                        value={`https://textile-dpp.vercel.app/final-passport`}
                                        size={160}
                                        bgColor="#fafafa"
                                        fgColor="#222"
                                        style={{ borderRadius: 8, background: '#fafafa', padding: 8 }}
                                    />
                                </div>

                                <div className="space-y-1">
                                    <div className="font-medium">{productData.productName || 'Product Name'}</div>
                                    <div className="text-sm text-muted-foreground">SKU: {productData.sku || 'N/A'}</div>
                                    <div className="text-sm text-muted-foreground">GTIN: {productData.gtin || 'N/A'}</div>
                                </div>

                                <div className="flex justify-center gap-1">
                                    {productData.ecoLabels.filter(label => label.certified).map((label) => (
                                        <Badge key={label.id} variant="outline" className="text-xs">
                                            {label.name}
                                        </Badge>
                                    ))}
                                </div>

                                <div className="text-sm">
                                    Recyclability: <span className={`font-medium ${getScoreColor(productData.recyclabilityScore)}`}>
                                        {productData.recyclabilityScore}/100
                                    </span>
                                </div>
                            </div>

                            <Button className="w-full" onClick={sharePassport}>
                                <Share2 className="h-4 w-4 mr-2" />
                                Share Passport
                            </Button>
                        </div>
                    </div>

                    {/* Impact Radar */}
                    <div className="rounded-lg border bg-card">
                        <div className="flex flex-col space-y-1.5 p-6">
                            <div className="flex items-center gap-2 text-base font-medium">
                                <Target className="h-4 w-4" />
                                Impact Radar
                            </div>
                            <p className="text-sm text-muted-foreground">Environmental impact assessment</p>
                        </div>
                        <div className="p-6 pt-0 space-y-4">
                            {/* Simplified Radar Chart Representation */}
                            <div className="grid grid-cols-2 gap-3">
                                <HoverCard>
                                    <HoverCardTrigger asChild>
                                        <div className="border border-border rounded-lg p-3 cursor-pointer hover:bg-muted/50">
                                            <div className="flex items-center gap-2 mb-2">
                                                <Thermometer className="h-4 w-4 text-red-500" />
                                                <span className="text-sm font-medium">Climate</span>
                                            </div>
                                            <div className="h-2 bg-gray-200 rounded-full">
                                                <div
                                                    className="h-2 bg-red-500 rounded-full transition-all duration-300"
                                                    style={{ width: `${impactData.climate}%` }}
                                                />
                                            </div>
                                            <div className="text-xs text-muted-foreground mt-1">
                                                {impactData.climate.toFixed(1)}/100
                                            </div>
                                        </div>
                                    </HoverCardTrigger>
                                    <HoverCardContent className="w-80">
                                        <div className="space-y-2">
                                            <h4 className="font-medium">Climate Impact</h4>
                                            <p className="text-sm text-muted-foreground">
                                                Based on carbon footprint: {productData.pefInputs.carbonFootprint} kgCO₂eq
                                            </p>
                                        </div>
                                    </HoverCardContent>
                                </HoverCard>

                                <HoverCard>
                                    <HoverCardTrigger asChild>
                                        <div className="border border-border rounded-lg p-3 cursor-pointer hover:bg-muted/50">
                                            <div className="flex items-center gap-2 mb-2">
                                                <Droplets className="h-4 w-4 text-blue-500" />
                                                <span className="text-sm font-medium">Water</span>
                                            </div>
                                            <div className="h-2 bg-gray-200 rounded-full">
                                                <div
                                                    className="h-2 bg-blue-500 rounded-full transition-all duration-300"
                                                    style={{ width: `${impactData.water}%` }}
                                                />
                                            </div>
                                            <div className="text-xs text-muted-foreground mt-1">
                                                {impactData.water.toFixed(1)}/100
                                            </div>
                                        </div>
                                    </HoverCardTrigger>
                                    <HoverCardContent className="w-80">
                                        <div className="space-y-2">
                                            <h4 className="font-medium">Water Impact</h4>
                                            <p className="text-sm text-muted-foreground">
                                                Based on water footprint: {productData.pefInputs.waterFootprint} L
                                            </p>
                                        </div>
                                    </HoverCardContent>
                                </HoverCard>

                                <HoverCard>
                                    <HoverCardTrigger asChild>
                                        <div className="border border-border rounded-lg p-3 cursor-pointer hover:bg-muted/50">
                                            <div className="flex items-center gap-2 mb-2">
                                                <Shield className="h-4 w-4 text-orange-500" />
                                                <span className="text-sm font-medium">Toxicity</span>
                                            </div>
                                            <div className="h-2 bg-gray-200 rounded-full">
                                                <div
                                                    className="h-2 bg-orange-500 rounded-full transition-all duration-300"
                                                    style={{ width: `${impactData.toxicity}%` }}
                                                />
                                            </div>
                                            <div className="text-xs text-muted-foreground mt-1">
                                                {impactData.toxicity.toFixed(1)}/100
                                            </div>
                                        </div>
                                    </HoverCardTrigger>
                                    <HoverCardContent className="w-80">
                                        <div className="space-y-2">
                                            <h4 className="font-medium">Toxicity Impact</h4>
                                            <p className="text-sm text-muted-foreground">
                                                Inverse of recyclability and eco-certifications
                                            </p>
                                        </div>
                                    </HoverCardContent>
                                </HoverCard>

                                <HoverCard>
                                    <HoverCardTrigger asChild>
                                        <div className="border border-border rounded-lg p-3 cursor-pointer hover:bg-muted/50">
                                            <div className="flex items-center gap-2 mb-2">
                                                <Recycle className="h-4 w-4 text-green-500" />
                                                <span className="text-sm font-medium">Circularity</span>
                                            </div>
                                            <div className="h-2 bg-gray-200 rounded-full">
                                                <div
                                                    className="h-2 bg-green-500 rounded-full transition-all duration-300"
                                                    style={{ width: `${impactData.circularity}%` }}
                                                />
                                            </div>
                                            <div className="text-xs text-muted-foreground mt-1">
                                                {impactData.circularity.toFixed(1)}/100
                                            </div>
                                        </div>
                                    </HoverCardTrigger>
                                    <HoverCardContent className="w-80">
                                        <div className="space-y-2">
                                            <h4 className="font-medium">Circularity Score</h4>
                                            <p className="text-sm text-muted-foreground">
                                                Based on recyclability score and packaging sustainability
                                            </p>
                                        </div>
                                    </HoverCardContent>
                                </HoverCard>
                            </div>
                        </div>
                    </div>

                    {/* Cost/Performance Tiles */}
                    <div className="rounded-lg border bg-card">
                        <div className="flex flex-col space-y-1.5 p-6">
                            <div className="flex items-center gap-2 text-base font-medium">
                                <DollarSign className="h-4 w-4" />
                                Cost & Performance
                            </div>
                        </div>
                        <div className="p-6 pt-0 space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                                <div className="border border-border rounded-lg p-3">
                                    <div className="text-xs text-muted-foreground">Production Cost</div>
                                    <div className="text-lg font-semibold">${costPerformance.productionCost}</div>
                                </div>

                                <div className="border border-border rounded-lg p-3">
                                    <div className="text-xs text-muted-foreground">Market Price</div>
                                    <div className="text-lg font-semibold">${costPerformance.marketPrice}</div>
                                </div>

                                <div className="border border-border rounded-lg p-3">
                                    <div className="text-xs text-muted-foreground">Profit Margin</div>
                                    <div className="text-lg font-semibold text-green-600">
                                        {costPerformance.profitMargin}%
                                    </div>
                                </div>

                                <div className="border border-border rounded-lg p-3">
                                    <div className="text-xs text-muted-foreground">Sustainability Premium</div>
                                    <div className="text-lg font-semibold text-blue-600">
                                        +{costPerformance.sustainabilityPremium}%
                                    </div>
                                </div>
                            </div>

                            <div className="pt-2 border-t border-border">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-muted-foreground">Market Performance</span>
                                    <div className="flex items-center gap-1 text-green-600">
                                        <TrendingUp className="h-3 w-3" />
                                        <span className="font-medium">Strong</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Summary */}
                    <div className="rounded-lg border bg-card">
                        <div className="flex flex-col space-y-1.5 p-6">
                            <div className="flex items-center gap-2 text-base font-medium">
                                <Star className="h-4 w-4" />
                                Product Summary
                            </div>
                        </div>
                        <div className="p-6 pt-0 space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">Recyclability Grade</span>
                                <Badge variant="outline" className={getScoreColor(productData.recyclabilityScore)}>
                                    {getScoreGrade(productData.recyclabilityScore)}
                                </Badge>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">Eco-Labels</span>
                                <span className="font-medium">
                                    {productData.ecoLabels.filter(label => label.certified).length}/5
                                </span>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">Packaging Sustainability</span>
                                <Badge variant={productData.packaging.recycledContent > 70 ? 'default' : 'secondary'}>
                                    {productData.packaging.recycledContent}% recycled
                                </Badge>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">Carbon Footprint</span>
                                <span className="font-medium">
                                    {productData.pefInputs.carbonFootprint} kgCO₂eq
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-2">
                <Button variant="outline">Save Draft</Button>
                <Button>Generate Passport</Button>
            </div>
        </div>
    )
}
