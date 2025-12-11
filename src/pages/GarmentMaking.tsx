import { useState } from 'react'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { Badge } from '../components/ui/badge'
import { Alert, AlertDescription } from '../components/ui/alert'
import {
    Factory,
    Users,
    DollarSign,
    Calendar as CalendarIcon,
    AlertTriangle,
    CheckCircle,
    XCircle,
    Shield,
    FileText,
    Zap,
    Scissors,
    BarChart3,
    Globe
} from 'lucide-react'

interface GarmentMakingData {
    factoryGln: string
    factoryName: string
    location: string
    workerConditions: WorkerConditions
    socialCompliance: SocialCompliance
    lineEnergy: number // kWh/garment
    cuttingWaste: number // percentage
    canVerify: boolean
}

interface WorkerConditions {
    averageWage: number // USD per month
    minimumWage: number // USD per month (local)
    wageRatio: number // actual wage / minimum wage
    totalWorkers: number
    workingHours: number // hours per week
    overtimeHours: number // hours per week
}

interface SocialCompliance {
    ilo: ComplianceStatus
    sa8000: ComplianceStatus
    bsci: ComplianceStatus
}

interface ComplianceStatus {
    certified: boolean
    auditDate: string
    expiryDate: string
    isExpired: boolean
    score: number
    auditor: string
    certificateNumber?: string
}

interface NCR {
    id: string
    title: string
    description: string
    severity: 'critical' | 'major' | 'minor'
    status: 'open' | 'in-progress' | 'closed'
    raisedDate: string
    dueDate: string
    assignedTo: string
}

const mockFactories = [
    { gln: '1234567890123', name: 'Sunrise Garments Ltd.', location: 'Dhaka, Bangladesh' },
    { gln: '2345678901234', name: 'Golden Needle Factory', location: 'Ho Chi Minh, Vietnam' },
    { gln: '3456789012345', name: 'Precision Apparel Co.', location: 'Bangalore, India' }
]

const mockNCRs: NCR[] = [
    {
        id: '1',
        title: 'Overtime Hours Exceeding Limits',
        description: 'Workers reported working more than 60 hours per week',
        severity: 'major',
        status: 'in-progress',
        raisedDate: '2024-02-15',
        dueDate: '2024-03-15',
        assignedTo: 'HR Manager'
    },
    {
        id: '2',
        title: 'Fire Safety Equipment Missing',
        description: 'Fire extinguishers not found in cutting section',
        severity: 'critical',
        status: 'open',
        raisedDate: '2024-03-01',
        dueDate: '2024-03-10',
        assignedTo: 'Safety Officer'
    },
    {
        id: '3',
        title: 'Worker Training Documentation',
        description: 'Missing training records for new employees',
        severity: 'minor',
        status: 'closed',
        raisedDate: '2024-01-20',
        dueDate: '2024-02-20',
        assignedTo: 'Training Coordinator'
    }
]

export function GarmentMakingPage() {
    const [garmentData, setGarmentData] = useState<GarmentMakingData>({
        factoryGln: '',
        factoryName: '',
        location: '',
        workerConditions: {
            averageWage: 0,
            minimumWage: 150, // Example minimum wage in USD
            wageRatio: 0,
            totalWorkers: 0,
            workingHours: 0,
            overtimeHours: 0
        },
        socialCompliance: {
            ilo: {
                certified: true,
                auditDate: '2023-06-15',
                expiryDate: '2024-06-15',
                isExpired: false,
                score: 85,
                auditor: 'Bureau Veritas'
            },
            sa8000: {
                certified: true,
                auditDate: '2023-08-20',
                expiryDate: '2024-02-20', // Expired
                isExpired: true,
                score: 78,
                auditor: 'SGS',
                certificateNumber: 'SA8000-2023-001'
            },
            bsci: {
                certified: false,
                auditDate: '2023-10-10',
                expiryDate: '2024-10-10',
                isExpired: false,
                score: 65,
                auditor: 'Intertek'
            }
        },
        lineEnergy: 0,
        cuttingWaste: 0,
        canVerify: false
    })

    const [ncrs] = useState<NCR[]>(mockNCRs)
    const [selectedFactory, setSelectedFactory] = useState<typeof mockFactories[0] | null>(null)

    // Check if any audit is expired
    const hasExpiredAudits = Object.values(garmentData.socialCompliance).some(compliance => compliance.isExpired)

    // Update verification eligibility
    const updateCanVerify = (data: GarmentMakingData) => {
        const hasValidCompliance = Object.values(data.socialCompliance).some(c => c.certified && !c.isExpired)
        const hasNoOpenCriticalNCRs = ncrs.filter(ncr => ncr.status === 'open' && ncr.severity === 'critical').length === 0
        const hasGoodWageRatio = data.workerConditions.wageRatio >= 1.0

        return hasValidCompliance && hasNoOpenCriticalNCRs && hasGoodWageRatio && !hasExpiredAudits
    }

    // Calculate wage ratio when wages change
    const updateWageRatio = (avgWage: number, minWage: number) => {
        const ratio = minWage > 0 ? avgWage / minWage : 0
        setGarmentData(prev => {
            const updated = {
                ...prev,
                workerConditions: {
                    ...prev.workerConditions,
                    averageWage: avgWage,
                    wageRatio: ratio
                }
            }
            updated.canVerify = updateCanVerify(updated)
            return updated
        })
    }

    const handleFactorySelect = (gln: string) => {
        const factory = mockFactories.find(f => f.gln === gln)
        if (factory) {
            setSelectedFactory(factory)
            setGarmentData(prev => ({
                ...prev,
                factoryGln: gln,
                factoryName: factory.name,
                location: factory.location
            }))
        }
    }

    const getComplianceBadge = (compliance: ComplianceStatus) => {
        if (!compliance.certified) {
            return <Badge variant="destructive" className="text-xs">Not Certified</Badge>
        }
        if (compliance.isExpired) {
            return <Badge variant="destructive" className="text-xs">Expired</Badge>
        }
        return <Badge variant="default" className="text-xs">Certified</Badge>
    }

    const getWageRatioColor = (ratio: number) => {
        if (ratio >= 1.5) return 'text-green-600'
        if (ratio >= 1.0) return 'text-yellow-600'
        return 'text-red-600'
    }

    const getWageRatioStatus = (ratio: number) => {
        if (ratio >= 1.5) return 'Excellent'
        if (ratio >= 1.0) return 'Fair'
        return 'Below Standards'
    }

    const getNCRSeverityColor = (severity: string) => {
        switch (severity) {
            case 'critical': return 'destructive'
            case 'major': return 'secondary'
            case 'minor': return 'outline'
            default: return 'outline'
        }
    }

    const getNCRStatusColor = (status: string) => {
        switch (status) {
            case 'open': return 'destructive'
            case 'in-progress': return 'secondary'
            case 'closed': return 'default'
            default: return 'outline'
        }
    }

    const openNCRs = ncrs.filter(ncr => ncr.status !== 'closed')
    const criticalNCRs = ncrs.filter(ncr => ncr.severity === 'critical' && ncr.status === 'open')

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-lg font-medium text-foreground">Garment Making (Tier 1)</h1>
                    <p className="text-sm text-muted-foreground">Track factory conditions, worker welfare, and social compliance</p>
                </div>

                <div className="flex items-center gap-1">
                    <Badge
                        variant={garmentData.canVerify ? 'default' : 'destructive'}
                        className="flex items-center gap-1 text-xs"
                    >
                        {garmentData.canVerify ? <CheckCircle className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                        {garmentData.canVerify ? 'Verification Ready' : 'Cannot Verify'}
                    </Badge>
                </div>
            </div>

            {/* Expired Audit Alert */}
            {hasExpiredAudits && (
                <Alert variant="destructive" className="text-sm">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                        <strong>Audit Expired:</strong> One or more social compliance audits have expired.
                        Renew certifications to enable "Verified" state.
                    </AlertDescription>
                </Alert>
            )}

            {/* Critical NCR Alert */}
            {criticalNCRs.length > 0 && (
                <Alert variant="destructive" className="text-sm">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                        <strong>Critical NCRs Open:</strong> {criticalNCRs.length} critical non-conformance report(s) must be resolved before verification.
                    </AlertDescription>
                </Alert>
            )}

            {/* Main Content */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Form */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Factory Information */}
                    <div className="rounded-lg border bg-card">
                        <div className="flex flex-col space-y-1.5 p-6">
                            <div className="flex items-center gap-2 text-base font-medium">
                                <Factory className="h-4 w-4" />
                                Factory Information
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Select factory and enter garment production details
                            </p>
                        </div>
                        <div className="p-6 pt-0 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="factory-gln">Factory GLN</Label>
                                    <Select value={garmentData.factoryGln} onValueChange={handleFactorySelect}>
                                        <SelectTrigger id="factory-gln">
                                            <SelectValue placeholder="Select factory GLN" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {mockFactories.map((factory) => (
                                                <SelectItem key={factory.gln} value={factory.gln}>
                                                    <div className="flex items-center gap-2">
                                                        <Globe className="h-4 w-4" />
                                                        <div>
                                                            <div className="font-medium">{factory.gln}</div>
                                                            <div className="text-xs text-muted-foreground">{factory.name}</div>
                                                        </div>
                                                    </div>
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {selectedFactory && (
                                        <div className="text-sm text-muted-foreground">
                                            {selectedFactory.name}, {selectedFactory.location}
                                        </div>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="line-energy">Line Energy (kWh/garment)</Label>
                                    <Input
                                        id="line-energy"
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        placeholder="Energy per garment"
                                        value={garmentData.lineEnergy || ''}
                                        onChange={(e) => setGarmentData({ ...garmentData, lineEnergy: Number(e.target.value) })}
                                        className="bg-white"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="cutting-waste">Cutting Waste (%)</Label>
                                    <Input
                                        id="cutting-waste"
                                        type="number"
                                        min="0"
                                        max="100"
                                        step="0.1"
                                        placeholder="Fabric waste percentage"
                                        value={garmentData.cuttingWaste || ''}
                                        onChange={(e) => setGarmentData({ ...garmentData, cuttingWaste: Number(e.target.value) })}
                                        className="bg-white"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Worker Conditions */}
                    <div className="rounded-lg border bg-card">
                        <div className="flex flex-col space-y-1.5 p-6">
                            <div className="flex items-center gap-2 text-base font-medium">
                                <Users className="h-4 w-4" />
                                Worker Conditions
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Track wages, working hours, and worker welfare
                            </p>
                        </div>
                        <div className="p-6 pt-0 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="avg-wage">Average Wage (USD/month)</Label>
                                    <Input
                                        id="avg-wage"
                                        type="number"
                                        min="0"
                                        placeholder="Average monthly wage"
                                        value={garmentData.workerConditions.averageWage || ''}
                                        onChange={(e) => updateWageRatio(Number(e.target.value), garmentData.workerConditions.minimumWage)}
                                        className="bg-white"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="min-wage">Local Minimum Wage (USD/month)</Label>
                                    <Input
                                        id="min-wage"
                                        type="number"
                                        min="0"
                                        placeholder="Local minimum wage"
                                        value={garmentData.workerConditions.minimumWage || ''}
                                        onChange={(e) => {
                                            const newMinWage = Number(e.target.value)
                                            setGarmentData(prev => ({
                                                ...prev,
                                                workerConditions: {
                                                    ...prev.workerConditions,
                                                    minimumWage: newMinWage
                                                }
                                            }))
                                            updateWageRatio(garmentData.workerConditions.averageWage, newMinWage)
                                        }}
                                        className="bg-white"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label>Wage Ratio</Label>
                                    <div className={`text-lg font-semibold ${getWageRatioColor(garmentData.workerConditions.wageRatio)}`}>
                                        {garmentData.workerConditions.wageRatio.toFixed(2)}x
                                    </div>
                                    <div className="text-sm text-muted-foreground">
                                        {getWageRatioStatus(garmentData.workerConditions.wageRatio)}
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="total-workers">Total Workers</Label>
                                    <Input
                                        id="total-workers"
                                        type="number"
                                        min="0"
                                        placeholder="Number of workers"
                                        value={garmentData.workerConditions.totalWorkers || ''}
                                        onChange={(e) => setGarmentData({
                                            ...garmentData,
                                            workerConditions: {
                                                ...garmentData.workerConditions,
                                                totalWorkers: Number(e.target.value)
                                            }
                                        })}
                                        className="bg-white"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="working-hours">Working Hours/Week</Label>
                                    <Input
                                        id="working-hours"
                                        type="number"
                                        min="0"
                                        max="168"
                                        placeholder="Regular hours per week"
                                        value={garmentData.workerConditions.workingHours || ''}
                                        onChange={(e) => setGarmentData({
                                            ...garmentData,
                                            workerConditions: {
                                                ...garmentData.workerConditions,
                                                workingHours: Number(e.target.value)
                                            }
                                        })}
                                        className="bg-white"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="overtime-hours">Overtime Hours/Week</Label>
                                    <Input
                                        id="overtime-hours"
                                        type="number"
                                        min="0"
                                        placeholder="Overtime hours per week"
                                        value={garmentData.workerConditions.overtimeHours || ''}
                                        onChange={(e) => setGarmentData({
                                            ...garmentData,
                                            workerConditions: {
                                                ...garmentData.workerConditions,
                                                overtimeHours: Number(e.target.value)
                                            }
                                        })}
                                        className="bg-white"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Social Compliance */}
                    <div className="rounded-lg border bg-card">
                        <div className="flex flex-col space-y-1.5 p-6">
                            <div className="flex items-center gap-2 text-base font-medium">
                                <Shield className="h-4 w-4" />
                                Social Compliance (ILO/SA8000/BSCI)
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Track certification status and audit information
                            </p>
                        </div>
                        <div className="p-6 pt-0">
                            <div className="space-y-4">
                                {Object.entries(garmentData.socialCompliance).map(([key, compliance]) => (
                                    <div key={key} className="rounded-lg p-4 hover:bg-muted/50">
                                        <div className="flex items-center justify-between mb-3">
                                            <div className="flex items-center gap-2">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-base font-medium uppercase">{key}</span>
                                                    {compliance.certified ? (
                                                        <Badge variant="default" className="text-xs px-2 py-0.5 h-5 flex items-center">Certified</Badge>
                                                    ) : compliance.isExpired ? (
                                                        <Badge variant="destructive" className="text-xs px-2 py-0.5 h-5 flex items-center">Expired</Badge>
                                                    ) : (
                                                        <Badge variant="destructive" className="text-xs px-2 py-0.5 h-5 flex items-center">Not Certified</Badge>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="text-sm text-muted-foreground">
                                                Score: {compliance.score}/100
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                            <div>
                                                <Label className="text-xs text-muted-foreground">Audit Date</Label>
                                                <div>{compliance.auditDate}</div>
                                            </div>
                                            <div>
                                                <Label className="text-xs text-muted-foreground">Expiry Date</Label>
                                                <div className={compliance.isExpired ? 'text-red-600 font-medium' : ''}>
                                                    {compliance.expiryDate}
                                                </div>
                                            </div>
                                            <div>
                                                <Label className="text-xs text-muted-foreground">Auditor</Label>
                                                <div>{compliance.auditor}</div>
                                            </div>
                                            <div>
                                                <Label className="text-xs text-muted-foreground">Certificate</Label>
                                                <div className="text-xs">
                                                    {compliance.certificateNumber || 'N/A'}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column - Dashboard */}
                <div className="space-y-6">
                    {/* Worker Welfare Dashboard */}
                    <div className="rounded-lg border bg-card">
                        <div className="flex flex-col space-y-1.5 p-6">
                            <div className="flex items-center gap-2 text-base font-medium">
                                <DollarSign className="h-4 w-4" />
                                Worker Welfare
                            </div>
                        </div>
                        <div className="p-6 pt-0 space-y-4">
                            {/* Wage Comparison Chart */}
                            <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span>Wage vs Minimum</span>
                                    <span className={getWageRatioColor(garmentData.workerConditions.wageRatio)}>
                                        {garmentData.workerConditions.wageRatio.toFixed(1)}x
                                    </span>
                                </div>
                                <div className="space-y-1">
                                    <div className="h-4 bg-gray-200 rounded-full">
                                        <div
                                            className="h-4 bg-blue-500 rounded-full transition-all duration-300"
                                            style={{
                                                width: `${Math.min((garmentData.workerConditions.wageRatio / 2) * 100, 100)}%`
                                            }}
                                        />
                                    </div>
                                    <div className="flex justify-between text-xs text-muted-foreground">
                                        <span>Min Wage</span>
                                        <span>2x Min Wage</span>
                                    </div>
                                </div>
                            </div>

                            {/* Key Metrics */}
                            <div className="space-y-3">
                                <div className="flex justify-between">
                                    <span className="text-sm text-muted-foreground">Total Workers</span>
                                    <span className="font-medium">{garmentData.workerConditions.totalWorkers}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-sm text-muted-foreground">Avg Working Hours</span>
                                    <span className="font-medium">{garmentData.workerConditions.workingHours}h/week</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-sm text-muted-foreground">Overtime Hours</span>
                                    <span className={`font-medium ${garmentData.workerConditions.overtimeHours > 12 ? 'text-red-600' : ''}`}>
                                        {garmentData.workerConditions.overtimeHours}h/week
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Audit Status */}
                    <div className="rounded-lg border bg-card">
                        <div className="flex flex-col space-y-1.5 p-6">
                            <div className="flex items-center gap-2 text-base font-medium">
                                <CalendarIcon className="h-4 w-4" />
                                Audit Status
                            </div>
                        </div>
                        <div className="p-6 pt-0 space-y-3">
                            {Object.entries(garmentData.socialCompliance).map(([key, compliance]) => (
                                <div key={key} className="flex items-center justify-between">
                                    <span className="text-sm uppercase font-medium">{key}</span>
                                    <div className="flex items-center gap-2">
                                        {compliance.isExpired ? (
                                            <AlertTriangle className="h-4 w-4 text-red-500" />
                                        ) : compliance.certified ? (
                                            <CheckCircle className="h-4 w-4 text-green-500" />
                                        ) : (
                                            <XCircle className="h-4 w-4 text-gray-400" />
                                        )}
                                        <span className="text-xs text-muted-foreground">
                                            Exp: {compliance.expiryDate}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* NCR Tracker */}
                    <div className="rounded-lg border bg-card">
                        <div className="flex flex-col space-y-1.5 p-6">
                            <div className="flex items-center gap-2 text-base font-medium">
                                <FileText className="h-4 w-4" />
                                NCR Tracker
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Non-Conformance Reports
                            </p>
                        </div>
                        <div className="p-6 pt-0 space-y-3">
                            <div className="grid grid-cols-3 gap-2 text-center text-sm">
                                <div className="border rounded p-2">
                                    <div className="font-semibold text-red-600">
                                        {ncrs.filter(n => n.status === 'open').length}
                                    </div>
                                    <div className="text-xs text-muted-foreground">Open</div>
                                </div>
                                <div className="border rounded p-2">
                                    <div className="font-semibold text-yellow-600">
                                        {ncrs.filter(n => n.status === 'in-progress').length}
                                    </div>
                                    <div className="text-xs text-muted-foreground">In Progress</div>
                                </div>
                                <div className="border rounded p-2">
                                    <div className="font-semibold text-green-600">
                                        {ncrs.filter(n => n.status === 'closed').length}
                                    </div>
                                    <div className="text-xs text-muted-foreground">Closed</div>
                                </div>
                            </div>

                            {/* Recent NCRs */}
                            <div className="space-y-2">
                                <Label className="text-xs font-medium">Recent NCRs</Label>
                                {openNCRs.slice(0, 3).map((ncr) => (
                                    <div key={ncr.id} className="rounded p-2 space-y-1 hover:bg-muted/50">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-medium">{ncr.title}</span>
                                            <Badge variant={getNCRSeverityColor(ncr.severity)} className="text-xs">
                                                {ncr.severity}
                                            </Badge>
                                        </div>
                                        <div className="text-xs text-muted-foreground">
                                            Due: {ncr.dueDate}
                                        </div>
                                        <Badge variant={getNCRStatusColor(ncr.status)} className="text-xs">
                                            {ncr.status}
                                        </Badge>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Performance Summary */}
                    <div className="rounded-lg border bg-card">
                        <div className="flex flex-col space-y-1.5 p-6">
                            <div className="flex items-center gap-2 text-base font-medium">
                                <BarChart3 className="h-4 w-4" />
                                Performance Summary
                            </div>
                        </div>
                        <div className="p-6 pt-0 space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">Energy Efficiency</span>
                                <div className="flex items-center gap-1">
                                    <Zap className="h-3.5 w-3.5 text-yellow-500" />
                                    <span className="text-sm font-medium">{garmentData.lineEnergy} kWh/garment</span>
                                </div>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">Fabric Waste</span>
                                <div className="flex items-center gap-1">
                                    <Scissors className="h-3.5 w-3.5 text-orange-500" />
                                    <span className="text-sm font-medium">{garmentData.cuttingWaste}%</span>
                                </div>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">Compliance Score</span>
                                <span className="text-sm font-medium">
                                    {Math.round(Object.values(garmentData.socialCompliance).reduce((sum, c) => sum + c.score, 0) / 3)}/100
                                </span>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">Verification Status</span>
                                <div className="flex items-center gap-1">
                                    {garmentData.canVerify ? (
                                        <CheckCircle className="h-3.5 w-3.5 text-green-500" />
                                    ) : (
                                        <XCircle className="h-3.5 w-3.5 text-red-500" />
                                    )}
                                    <span className="text-sm font-medium">
                                        {garmentData.canVerify ? 'Ready' : 'Blocked'}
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
                <Button disabled={!garmentData.canVerify} size="sm">
                    {garmentData.canVerify ? 'Save & Verify' : 'Cannot Verify - Check Requirements'}
                </Button>
            </div>
        </div>
    )
}
