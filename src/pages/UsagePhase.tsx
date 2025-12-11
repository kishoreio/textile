import { useState, useRef } from 'react'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { Badge } from '../components/ui/badge'
import { Textarea } from '../components/ui/textarea'
import { Progress } from '../components/ui/progress'
import {
    Clock,
    Wrench,
    Sparkles,
    Package,
    RefreshCw,
    DollarSign,
    Calendar,
    Upload,
    FileText,
    Download,
    User,
    Shield,
    Award,
    TrendingUp,
    TrendingDown,
    AlertCircle,
    CheckCircle,
    Plus,
    Eye,
    Hash
} from 'lucide-react'

type EventType = 'repair' | 'clean' | 'rental' | 'resale' | 'maintenance' | 'inspection'

interface UsageEvent {
    id: string
    date: string
    type: EventType
    notes: string
    receiptUrl?: string
    receiptFileName?: string
    cost?: number
    duration?: number // days for rental
    customerToken?: string
}

interface WarrantyInfo {
    startDate: string
    endDate: string
    isActive: boolean
    claimsUsed: number
    claimsTotal: number
    coverageType: string
    registrationNumber: string
}

interface CustomerToken {
    tokenId: string
    anonymizedId: string
    region: string
    registrationDate: string
    isActive: boolean
}

interface KPIs {
    lifetimeExtensionScore: number // 0-100
    repairFrequencyIndex: number // repairs per year
    usageDays: number
    totalRepairCost: number
    averageRepairTime: number
}

const mockEvents: UsageEvent[] = [
    {
        id: '1',
        date: '2024-01-15',
        type: 'repair',
        notes: 'Replaced button due to wear',
        receiptUrl: '#',
        receiptFileName: 'repair_receipt_001.pdf',
        cost: 15.50,
        customerToken: 'CT-A7B9-****'
    },
    {
        id: '2',
        date: '2024-02-20',
        type: 'clean',
        notes: 'Professional cleaning service',
        receiptUrl: '#',
        receiptFileName: 'cleaning_receipt.pdf',
        cost: 25.00,
        customerToken: 'CT-A7B9-****'
    },
    {
        id: '3',
        date: '2024-03-10',
        type: 'rental',
        notes: 'Rented out for fashion week event',
        duration: 7,
        cost: 120.00,
        customerToken: 'CT-X2M5-****'
    },
    {
        id: '4',
        date: '2024-03-25',
        type: 'maintenance',
        notes: 'Regular maintenance check',
        cost: 8.00,
        customerToken: 'CT-A7B9-****'
    }
]

const mockWarranty: WarrantyInfo = {
    startDate: '2023-06-15',
    endDate: '2025-06-15',
    isActive: true,
    claimsUsed: 2,
    claimsTotal: 5,
    coverageType: 'Full Coverage',
    registrationNumber: 'WR-2023-0847'
}

const mockCustomerToken: CustomerToken = {
    tokenId: 'CT-A7B9-2K8X',
    anonymizedId: 'USR-ANON-7423',
    region: 'EU-West',
    registrationDate: '2023-06-15',
    isActive: true
}

export function UsagePhasePage() {
    const [events, setEvents] = useState<UsageEvent[]>(mockEvents)
    const [warranty] = useState<WarrantyInfo>(mockWarranty)
    const [customerToken] = useState<CustomerToken>(mockCustomerToken)
    const [uploadProgress, setUploadProgress] = useState(0)
    const [isUploading, setIsUploading] = useState(false)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const [newEvent, setNewEvent] = useState<Partial<UsageEvent>>({
        date: new Date().toISOString().split('T')[0],
        type: 'repair',
        notes: '',
        cost: 0
    })

    // Calculate KPIs
    const calculateKPIs = (): KPIs => {
        const repairEvents = events.filter(e => e.type === 'repair')
        const startDate = new Date(warranty.startDate)
        const currentDate = new Date()
        const usageDays = Math.floor((currentDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))
        const usageYears = usageDays / 365

        const totalRepairCost = events.filter(e => e.cost).reduce((sum, e) => sum + (e.cost || 0), 0)
        const repairFrequencyIndex = usageYears > 0 ? repairEvents.length / usageYears : 0

        // Lifetime extension score based on events that extend product life
        const extensionEvents = events.filter(e => ['repair', 'clean', 'maintenance'].includes(e.type))
        const lifetimeExtensionScore = Math.min(100, extensionEvents.length * 15 + (events.filter(e => e.type === 'rental').length * 5))

        const averageRepairTime = repairEvents.length > 0 ? 3 : 0 // Mock average

        return {
            lifetimeExtensionScore,
            repairFrequencyIndex,
            usageDays,
            totalRepairCost,
            averageRepairTime
        }
    }

    const kpis = calculateKPIs()

    const addEvent = () => {
        if (!newEvent.date || !newEvent.type || !newEvent.notes) {
            return
        }

        const event: UsageEvent = {
            id: String(Date.now()),
            date: newEvent.date!,
            type: newEvent.type!,
            notes: newEvent.notes!,
            cost: newEvent.cost,
            customerToken: customerToken.tokenId
        }

        setEvents([...events, event].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()))

        // Reset form
        setNewEvent({
            date: new Date().toISOString().split('T')[0],
            type: 'repair',
            notes: '',
            cost: 0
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
                    return 100
                }
                return prev + 10
            })
        }, 200)
    }

    const getEventIcon = (type: EventType) => {
        switch (type) {
            case 'repair': return <Wrench className="h-4 w-4" />
            case 'clean': return <Sparkles className="h-4 w-4" />
            case 'rental': return <Package className="h-4 w-4" />
            case 'resale': return <DollarSign className="h-4 w-4" />
            case 'maintenance': return <RefreshCw className="h-4 w-4" />
            case 'inspection': return <Eye className="h-4 w-4" />
        }
    }

    const getEventColor = (type: EventType) => {
        switch (type) {
            case 'repair': return 'border-red-200 bg-red-50'
            case 'clean': return 'border-blue-200 bg-blue-50'
            case 'rental': return 'border-green-200 bg-green-50'
            case 'resale': return 'border-purple-200 bg-purple-50'
            case 'maintenance': return 'border-yellow-200 bg-yellow-50'
            case 'inspection': return 'border-gray-200 bg-gray-50'
        }
    }

    const getEventBadgeVariant = (type: EventType) => {
        switch (type) {
            case 'repair': return 'destructive' as const
            case 'clean': return 'default' as const
            case 'rental': return 'secondary' as const
            case 'resale': return 'outline' as const
            case 'maintenance': return 'secondary' as const
            case 'inspection': return 'outline' as const
        }
    }

    const getKPITrend = (score: number) => {
        if (score >= 70) return { icon: TrendingUp, color: 'text-green-600', label: 'Excellent' }
        if (score >= 50) return { icon: TrendingUp, color: 'text-yellow-600', label: 'Good' }
        return { icon: TrendingDown, color: 'text-red-600', label: 'Needs Attention' }
    }

    const lifetimeTrend = getKPITrend(kpis.lifetimeExtensionScore)

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-lg font-medium text-foreground">Usage Phase</h1>
                    <p className="text-sm text-muted-foreground">Track product lifecycle events, repairs, and customer interactions</p>
                </div>

                <div className="flex items-center gap-1">
                    <Badge variant="outline" className="flex items-center gap-1 text-xs">
                        <Clock className="h-3 w-3" />
                        {kpis.usageDays} days in use
                    </Badge>
                    <Badge variant="outline" className="flex items-center gap-1 text-xs">
                        <Award className="h-3 w-3" />
                        Score: {kpis.lifetimeExtensionScore}/100
                    </Badge>
                </div>
            </div>

            {/* Main Content */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Timeline and Form */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Add New Event */}
                    <div className="rounded-lg border bg-card">
                        <div className="flex flex-col space-y-1.5 p-6">
                            <div className="flex items-center gap-2 text-base font-medium">
                                <Plus className="h-4 w-4" />
                                Add Usage Event
                            </div>
                            <p className="text-sm text-muted-foreground">Record repair, cleaning, rental, or resale events</p>
                        </div>
                        <div className="p-6 pt-0 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="event-date">Date</Label>
                                    <Input
                                        id="event-date"
                                        type="date"
                                        value={newEvent.date}
                                        onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                                        className="bg-white sm:text-sm"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="event-type">Event Type</Label>
                                    <Select
                                        value={newEvent.type}
                                        onValueChange={(value: EventType) => setNewEvent({ ...newEvent, type: value })}
                                    >
                                        <SelectTrigger id="event-type" className="bg-white sm:text-sm">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="repair">
                                                <div className="flex items-center gap-2">
                                                    <Wrench className="h-4 w-4" />
                                                    Repair
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="clean">
                                                <div className="flex items-center gap-2">
                                                    <Sparkles className="h-4 w-4" />
                                                    Cleaning
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="rental">
                                                <div className="flex items-center gap-2">
                                                    <Package className="h-4 w-4" />
                                                    Rental
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="resale">
                                                <div className="flex items-center gap-2">
                                                    <DollarSign className="h-4 w-4" />
                                                    Resale
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="maintenance">
                                                <div className="flex items-center gap-2">
                                                    <RefreshCw className="h-4 w-4" />
                                                    Maintenance
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="inspection">
                                                <div className="flex items-center gap-2">
                                                    <Eye className="h-4 w-4" />
                                                    Inspection
                                                </div>
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="event-cost">Cost ($)</Label>
                                    <Input
                                        id="event-cost"
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={newEvent.cost || ''}
                                        onChange={(e) => setNewEvent({ ...newEvent, cost: Number(e.target.value) })}
                                        className="bg-white sm:text-sm"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="event-notes">Notes</Label>
                                <Textarea
                                    id="event-notes"
                                    placeholder="Describe the event details..."
                                    value={newEvent.notes}
                                    onChange={(e) => setNewEvent({ ...newEvent, notes: e.target.value })}
                                    className="bg-white sm:text-sm"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label>Receipt Upload</Label>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        onClick={() => fileInputRef.current?.click()}
                                        disabled={isUploading}
                                        className="sm:text-sm"
                                    >
                                        <Upload className="h-4 w-4 mr-2" />
                                        {isUploading ? 'Uploading...' : 'Upload Receipt'}
                                    </Button>
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept=".pdf,.jpg,.png,.jpeg"
                                        className="hidden"
                                        onChange={handleFileUpload}
                                    />
                                </div>

                                {isUploading && (
                                    <div className="space-y-2">
                                        <Progress value={uploadProgress} className="w-full" />
                                        <div className="text-sm text-muted-foreground">
                                            Uploading receipt... {uploadProgress}%
                                        </div>
                                    </div>
                                )}
                            </div>

                            <Button onClick={addEvent} disabled={!newEvent.date || !newEvent.type || !newEvent.notes} className="sm:text-sm">
                                Add Event
                            </Button>
                        </div>
                    </div>

                    {/* Event Timeline */}
                    <div className="rounded-lg border bg-card">
                        <div className="flex flex-col space-y-1.5 p-6">
                            <div className="flex items-center gap-2 text-base font-medium">
                                <Clock className="h-4 w-4" />
                                Event Timeline
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Chronological history of product usage events
                            </p>
                        </div>
                        <div className="p-6 pt-0 space-y-4">
                            <div className="relative">
                                {/* Single continuous vertical line, perfectly centered with icon */}
                                <div className="absolute left-8 top-0 bottom-0 w-px bg-border z-0 translate-x-1/2" />
                                <div className="space-y-8">
                                    {events.map((event, index) => (
                                        <div key={event.id} className="relative min-h-[80px] flex items-start">
                                            {/* Timeline icon, perfectly centered on the line */}
                                            <div className="absolute left-8 top-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-background border flex items-center justify-center z-10">
                                                {getEventIcon(event.type)}
                                            </div>
                                            {/* Event card */}
                                            <div className={`ml-16 w-full rounded-lg p-4 ${getEventColor(event.type)}`}>
                                                <div className="flex items-start gap-3">
                                                    <div className="flex-grow space-y-2">
                                                        <div className="flex items-center justify-between">
                                                            <div className="flex items-center gap-2">
                                                                <Badge variant={getEventBadgeVariant(event.type)} className="text-xs flex items-center gap-1">
                                                                    {event.type}
                                                                </Badge>
                                                                <span className="text-sm text-muted-foreground">
                                                                    {new Date(event.date).toLocaleDateString()}
                                                                </span>
                                                            </div>
                                                            {event.cost && (
                                                                <span className="font-medium">${event.cost.toFixed(2)}</span>
                                                            )}
                                                        </div>
                                                        <p className="text-sm">{event.notes}</p>
                                                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                                            {event.customerToken && (
                                                                <div className="flex items-center gap-1">
                                                                    <Hash className="h-3 w-3" />
                                                                    {event.customerToken}
                                                                </div>
                                                            )}
                                                            {event.receiptFileName && (
                                                                <div className="flex items-center gap-1">
                                                                    <FileText className="h-3 w-3" />
                                                                    <span>{event.receiptFileName}</span>
                                                                    <Button variant="ghost" size="sm" className="h-4 w-4 p-0">
                                                                        <Download className="h-3 w-3" />
                                                                    </Button>
                                                                </div>
                                                            )}
                                                            {event.duration && (
                                                                <span>{event.duration} days</span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column - Cards and KPIs */}
                <div className="space-y-6">
                    {/* Warranty Card */}
                    <div className="rounded-lg border bg-card">
                        <div className="flex flex-col space-y-1.5 p-6">
                            <div className="flex items-center gap-2 text-base font-medium">
                                <Shield className="h-4 w-4" />
                                Warranty Information
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Details about the product's warranty coverage
                            </p>
                        </div>
                        <div className="p-6 pt-0 space-y-4">
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-muted-foreground">Status</span>
                                    <Badge variant={warranty.isActive ? 'default' : 'destructive'} className="text-xs flex items-center gap-1">
                                        {warranty.isActive ? 'Active' : 'Expired'}
                                    </Badge>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-muted-foreground">Coverage</span>
                                    <span className="text-sm font-medium">
                                        {warranty.coverageType}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-muted-foreground">Registration</span>
                                    <span className="text-sm font-mono">
                                        {warranty.registrationNumber}
                                    </span>
                                </div>

                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-muted-foreground">Claims Used</span>
                                        <span className="text-sm font-medium">
                                            {warranty.claimsUsed}/{warranty.claimsTotal}
                                        </span>
                                    </div>
                                    <Progress
                                        value={(warranty.claimsUsed / warranty.claimsTotal) * 100}
                                        className="w-full"
                                    />
                                </div>

                                <div className="pt-2 border-t border-border text-xs text-muted-foreground">
                                    <div>Valid: {warranty.startDate} to {warranty.endDate}</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Customer Token */}
                    <div className="rounded-lg border bg-card">
                        <div className="flex flex-col space-y-1.5 p-6">
                            <div className="flex items-center gap-2 text-base font-medium">
                                <User className="h-4 w-4" />
                                Customer Token (Anonymised)
                            </div>
                            <p className="text-sm text-muted-foreground">
                                The unique identifier for the product's owner
                            </p>
                        </div>
                        <div className="p-6 pt-0 space-y-3">
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-muted-foreground">Token ID</span>
                                    <span className="text-sm font-mono">
                                        {customerToken.tokenId}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-muted-foreground">Anonymous ID</span>
                                    <span className="text-sm font-mono">
                                        {customerToken.anonymizedId}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-muted-foreground">Region</span>
                                    <Badge variant="outline" className="text-xs flex items-center gap-1">
                                        {customerToken.region}
                                    </Badge>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-muted-foreground">Registered</span>
                                    <span className="text-sm">
                                        {customerToken.registrationDate}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-muted-foreground">Status</span>
                                    <div className="flex items-center gap-1">
                                        {customerToken.isActive ? (
                                            <CheckCircle className="h-3 w-3 text-green-600" />
                                        ) : (
                                            <AlertCircle className="h-3 w-3 text-red-600" />
                                        )}
                                        <span className="text-sm">
                                            {customerToken.isActive ? 'Active' : 'Inactive'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* KPIs */}
                    <div className="rounded-lg border bg-card">
                        <div className="flex flex-col space-y-1.5 p-6">
                            <div className="flex items-center gap-2 text-base font-medium">
                                <Award className="h-4 w-4" />
                                Key Performance Indicators
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Metrics that help evaluate the product's performance
                            </p>
                        </div>
                        <div className="p-6 pt-0 space-y-4">
                            <div className="space-y-3">
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-muted-foreground">Lifetime Extension Score</span>
                                        <div className="flex items-center gap-1">
                                            <lifetimeTrend.icon className={`h-3 w-3 ${lifetimeTrend.color}`} />
                                            <span className="text-sm font-medium">
                                                {kpis.lifetimeExtensionScore}/100
                                            </span>
                                        </div>
                                    </div>
                                    <Progress value={kpis.lifetimeExtensionScore} className="w-full" />
                                    <div className="text-xs text-muted-foreground">{lifetimeTrend.label}</div>
                                </div>

                                <div className="space-y-1">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-muted-foreground">Repair Frequency Index</span>
                                        <span className="text-sm font-medium">
                                            {kpis.repairFrequencyIndex.toFixed(2)}/year
                                        </span>
                                    </div>
                                    <div className="text-xs text-muted-foreground">
                                        {kpis.repairFrequencyIndex < 1 ? 'Low maintenance' :
                                            kpis.repairFrequencyIndex < 3 ? 'Moderate maintenance' : 'High maintenance'}
                                    </div>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-muted-foreground">Total Repair Cost</span>
                                    <span className="text-sm font-medium">${kpis.totalRepairCost.toFixed(2)}</span>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-muted-foreground">Usage Duration</span>
                                    <span className="text-sm font-medium">{kpis.usageDays} days</span>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-muted-foreground">Avg. Repair Time</span>
                                    <span className="text-sm font-medium">{kpis.averageRepairTime} days</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Event Summary */}
                    <div className="rounded-lg border bg-card">
                        <div className="flex flex-col space-y-1.5 p-6">
                            <div className="flex items-center gap-2 text-base font-medium">
                                <Calendar className="h-4 w-4" />
                                Event Summary
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Overview of different types of events recorded
                            </p>
                        </div>
                        <div className="p-6 pt-0 space-y-3">
                            {(['repair', 'clean', 'rental', 'resale', 'maintenance'] as EventType[]).map((type) => {
                                const typeEvents = events.filter(e => e.type === type)
                                if (typeEvents.length === 0) return null

                                return (
                                    <div key={type} className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            {getEventIcon(type)}
                                            <span className="text-sm capitalize">{type}</span>
                                        </div>
                                        <Badge variant="outline" className="text-xs flex items-center gap-1">
                                            {typeEvents.length}
                                        </Badge>
                                    </div>
                                )
                            })}

                            <div className="pt-2 border-t border-border">
                                <div className="flex items-center justify-between font-medium">
                                    <span className="text-sm">Total Events</span>
                                    <span className="text-sm">{events.length}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-2">
                <Button variant="outline" className="sm:text-sm">Export Timeline</Button>
                <Button className="sm:text-sm">Generate Report</Button>
            </div>
        </div>
    )
}



