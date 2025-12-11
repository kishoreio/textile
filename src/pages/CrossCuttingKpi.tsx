import { useState } from 'react'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'
import { Progress } from '../components/ui/progress'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs'
import {
    TrendingUp,
    TrendingDown,
    Users,
    Shield,
    AlertTriangle,
    CheckCircle,
    Clock,
    Droplets,
    Recycle,
    UserCheck,
    Activity,
    Server,
    Wifi,
    Database,
    AlertCircle,
    Thermometer,
    Target,
    Award,
    FileCheck,
    RefreshCw,
    Download
} from 'lucide-react'

interface EnvironmentalKPI {
    carbonPerKg: number[] // kg CO2e per kg product over time
    waterPerKg: number[] // L per kg product over time
    circularityPercentage: number
    periods: string[]
}

interface SocialKPI {
    wageRatio: number // actual wage / minimum wage
    genderRatio: { male: number; female: number; other: number }
    safetyIncidents: number
    childLabourCompliance: boolean
    forcedLabourCompliance: boolean
}


interface OpsKPI {
    jobSuccesses: number
    jobFailures: number
    connectorHealth: ConnectorStatus[]
    dataLatency: number // minutes
    dlqDepth: number // dead letter queue depth
}

interface HazardousSubstance {
    substance: string
    casNumber: string
    usage: number // kg
    limit: number // kg
    status: 'compliant' | 'warning' | 'violation'
    location: string
}

interface Certification {
    name: string
    type: 'environmental' | 'social' | 'quality'
    issuer: string
    validFrom: string
    validTo: string
    status: 'valid' | 'expiring' | 'expired'
}

interface Audit {
    facility: string
    type: string
    date: string
    score: number
    status: 'passed' | 'conditional' | 'failed'
    findings: number
}

interface RegistrySync {
    registry: string
    lastSync: string
    status: 'synced' | 'pending' | 'failed'
    records: number
}

interface ConnectorStatus {
    name: string
    type: string
    status: 'healthy' | 'degraded' | 'down'
    uptime: number
    lastCheck: string
}

const mockEnvironmental: EnvironmentalKPI = {
    carbonPerKg: [2.4, 2.2, 2.1, 1.9, 1.8, 1.7],
    waterPerKg: [45, 42, 40, 38, 36, 35],
    circularityPercentage: 73,
    periods: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']
}

const mockSocial: SocialKPI = {
    wageRatio: 1.4,
    genderRatio: { male: 45, female: 52, other: 3 },
    safetyIncidents: 2,
    childLabourCompliance: true,
    forcedLabourCompliance: true
}

const mockHazardous: HazardousSubstance[] = [
    { substance: 'Formaldehyde', casNumber: '50-00-0', usage: 12.5, limit: 20, status: 'compliant', location: 'Finishing Unit' },
    { substance: 'Lead compounds', casNumber: '7439-92-1', usage: 0.8, limit: 1.0, status: 'warning', location: 'Dyeing Unit' },
    { substance: 'Benzene', casNumber: '71-43-2', usage: 0.0, limit: 0.5, status: 'compliant', location: 'All Units' },
    { substance: 'Chromium VI', casNumber: '18540-29-9', usage: 2.1, limit: 2.0, status: 'violation', location: 'Tanning Unit' }
]

const mockCertifications: Certification[] = [
    { name: 'ISO 14001', type: 'environmental', issuer: 'BSI', validFrom: '2023-01-15', validTo: '2026-01-15', status: 'valid' },
    { name: 'SA8000', type: 'social', issuer: 'SAI', validFrom: '2023-06-01', validTo: '2024-12-01', status: 'expiring' },
    { name: 'GOTS', type: 'environmental', issuer: 'Control Union', validFrom: '2023-03-10', validTo: '2025-03-10', status: 'valid' },
    { name: 'OEKO-TEX', type: 'quality', issuer: 'OEKO-TEX', validFrom: '2022-11-20', validTo: '2024-11-20', status: 'expiring' }
]

const mockAudits: Audit[] = [
    { facility: 'Main Factory', type: 'Social Compliance', date: '2024-01-15', score: 92, status: 'passed', findings: 3 },
    { facility: 'Dyeing Unit', type: 'Environmental', date: '2024-02-20', score: 78, status: 'conditional', findings: 8 },
    { facility: 'Warehouse', type: 'Safety', date: '2024-03-10', score: 96, status: 'passed', findings: 1 },
    { facility: 'Finishing Unit', type: 'Quality', date: '2024-03-25', score: 88, status: 'passed', findings: 4 }
]

const mockRegistrySync: RegistrySync[] = [
    { registry: 'EU ESPR', lastSync: '2024-03-28 14:30', status: 'synced', records: 1247 },
    { registry: 'CPCB India', lastSync: '2024-03-28 12:15', status: 'synced', records: 892 },
    { registry: 'US EPA', lastSync: '2024-03-27 18:45', status: 'pending', records: 654 },
    { registry: 'China MEE', lastSync: '2024-03-26 09:20', status: 'failed', records: 0 }
]

const mockConnectors: ConnectorStatus[] = [
    { name: 'SAP Connector', type: 'ERP', status: 'healthy', uptime: 99.8, lastCheck: '2024-03-28 15:45' },
    { name: 'Blockchain Gateway', type: 'Web3', status: 'healthy', uptime: 99.9, lastCheck: '2024-03-28 15:44' },
    { name: 'IoT Sensors', type: 'Hardware', status: 'degraded', uptime: 94.2, lastCheck: '2024-03-28 15:43' },
    { name: 'IPFS Storage', type: 'Storage', status: 'healthy', uptime: 99.5, lastCheck: '2024-03-28 15:42' },
    { name: 'Email Service', type: 'Notification', status: 'down', uptime: 0, lastCheck: '2024-03-28 10:15' }
]

const mockOps: OpsKPI = {
    jobSuccesses: 1247,
    jobFailures: 23,
    connectorHealth: mockConnectors,
    dataLatency: 2.3,
    dlqDepth: 15
}

export function CrossCuttingKpiPage() {
    const [selectedTab, setSelectedTab] = useState('environmental')

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'valid':
            case 'synced':
            case 'healthy':
            case 'passed':
            case 'compliant':
                return 'default'
            case 'expiring':
            case 'pending':
            case 'degraded':
            case 'conditional':
            case 'warning':
                return 'secondary'
            case 'expired':
            case 'failed':
            case 'down':
            case 'violation':
                return 'destructive'
            default:
                return 'outline'
        }
    }

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'valid':
            case 'synced':
            case 'healthy':
            case 'passed':
            case 'compliant':
                return <CheckCircle className="h-3 w-3" />
            case 'expiring':
            case 'pending':
            case 'degraded':
            case 'conditional':
            case 'warning':
                return <AlertTriangle className="h-3 w-3" />
            case 'expired':
            case 'failed':
            case 'down':
            case 'violation':
                return <AlertCircle className="h-3 w-3" />
            default:
                return <Clock className="h-3 w-3" />
        }
    }

    const getTrendIcon = (current: number, previous: number) => {
        if (current < previous) return <TrendingDown className="h-4 w-4 text-green-600" />
        if (current > previous) return <TrendingUp className="h-4 w-4 text-red-600" />
        return <TrendingUp className="h-4 w-4 text-gray-400" />
    }

    const currentCarbon = mockEnvironmental.carbonPerKg[mockEnvironmental.carbonPerKg.length - 1]
    const previousCarbon = mockEnvironmental.carbonPerKg[mockEnvironmental.carbonPerKg.length - 2]
    const currentWater = mockEnvironmental.waterPerKg[mockEnvironmental.waterPerKg.length - 1]
    const previousWater = mockEnvironmental.waterPerKg[mockEnvironmental.waterPerKg.length - 2]

    const successRate = (mockOps.jobSuccesses / (mockOps.jobSuccesses + mockOps.jobFailures)) * 100
    const healthyConnectors = mockOps.connectorHealth.filter(c => c.status === 'healthy').length

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-lg font-medium text-foreground">Cross-Cutting KPIs</h1>
                    <p className="text-sm text-muted-foreground">Executive dashboard for environmental, social, governance, and operational metrics</p>
                </div>

                <div className="flex items-center gap-1">
                    <Badge variant="outline" className="flex items-center gap-1 text-xs">
                        <Activity className="h-3 w-3" />
                        System Health: {healthyConnectors}/{mockOps.connectorHealth.length}
                    </Badge>
                    <Button variant="outline" size="sm">
                        <Download className="h-3 w-3 mr-1" />
                        Export Report
                    </Button>
                </div>
            </div>

            {/* KPI Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="rounded-lg border bg-card p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-muted-foreground">Carbon Footprint</p>
                            <p className="text-2xl font-bold">{currentCarbon} kg</p>
                            <p className="text-xs text-muted-foreground">CO₂e per kg product</p>
                        </div>
                        <div className="flex items-center gap-1">
                            {getTrendIcon(currentCarbon, previousCarbon)}
                            <Thermometer className="h-8 w-8 text-muted-foreground" />
                        </div>
                    </div>
                </div>

                <div className="rounded-lg border bg-card p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-muted-foreground">Water Usage</p>
                            <p className="text-2xl font-bold">{currentWater} L</p>
                            <p className="text-xs text-muted-foreground">per kg product</p>
                        </div>
                        <div className="flex items-center gap-1">
                            {getTrendIcon(currentWater, previousWater)}
                            <Droplets className="h-8 w-8 text-muted-foreground" />
                        </div>
                    </div>
                </div>

                <div className="rounded-lg border bg-card p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-muted-foreground">Circularity Score</p>
                            <p className="text-2xl font-bold">{mockEnvironmental.circularityPercentage}%</p>
                            <p className="text-xs text-muted-foreground">material recovery</p>
                        </div>
                        <div className="flex items-center gap-1">
                            <TrendingUp className="h-4 w-4 text-green-600" />
                            <Recycle className="h-8 w-8 text-muted-foreground" />
                        </div>
                    </div>
                </div>

                <div className="rounded-lg border bg-card p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-muted-foreground">Job Success Rate</p>
                            <p className="text-2xl font-bold">{successRate.toFixed(1)}%</p>
                            <p className="text-xs text-muted-foreground">system reliability</p>
                        </div>
                        <div className="flex items-center gap-1">
                            <TrendingUp className="h-4 w-4 text-green-600" />
                            <Activity className="h-8 w-8 text-muted-foreground" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Dashboard Tabs */}
            <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="environmental" className="flex items-center gap-2">
                        <Thermometer className="h-4 w-4" />
                        Environmental
                    </TabsTrigger>
                    <TabsTrigger value="social" className="flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        Social (BRSR)
                    </TabsTrigger>
                    <TabsTrigger value="governance" className="flex items-center gap-2">
                        <Shield className="h-4 w-4" />
                        Governance
                    </TabsTrigger>
                    <TabsTrigger value="ops" className="flex items-center gap-2">
                        <Server className="h-4 w-4" />
                        Ops/SRE
                    </TabsTrigger>
                </TabsList>

                {/* Environmental Tab */}
                <TabsContent value="environmental" className="space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Carbon per kg (line chart simulation) */}
                        <div className="rounded-lg border bg-card">
                            <div className="flex flex-col space-y-1.5 p-6">
                                <div className="flex items-center gap-2 text-base font-medium">
                                    <TrendingDown className="h-4 w-4 text-green-600" />
                                    Carbon Footprint Trend
                                </div>
                                <p className="text-sm text-muted-foreground">kg CO₂e per kg product over time</p>
                            </div>
                            <div className="p-6 pt-0">
                                <div className="space-y-4">
                                    <div className="h-48 flex items-end gap-2">
                                        {mockEnvironmental.carbonPerKg.map((value, index) => (
                                            <div key={index} className="flex-1 flex flex-col items-center gap-1">
                                                <div
                                                    className="w-full bg-red-500 rounded-t transition-all duration-300"
                                                    style={{ height: `${(value / Math.max(...mockEnvironmental.carbonPerKg)) * 100}%` }}
                                                />
                                                <span className="text-xs text-muted-foreground">
                                                    {mockEnvironmental.periods[index]}
                                                </span>
                                                <span className="text-xs font-medium">{value}</span>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="text-sm text-green-600 flex items-center gap-1">
                                        <TrendingDown className="h-4 w-4" />
                                        29% reduction over 6 months
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Water per kg (bar chart) */}
                        <div className="rounded-lg border bg-card">
                            <div className="flex flex-col space-y-1.5 p-6">
                                <div className="flex items-center gap-2 text-base font-medium">
                                    <Droplets className="h-4 w-4 text-blue-600" />
                                    Water Usage Trend
                                </div>
                                <p className="text-sm text-muted-foreground">Liters per kg product</p>
                            </div>
                            <div className="p-6 pt-0">
                                <div className="space-y-4">
                                    <div className="space-y-3">
                                        {mockEnvironmental.waterPerKg.map((value, index) => (
                                            <div key={index} className="flex items-center gap-3">
                                                <span className="text-sm w-8">{mockEnvironmental.periods[index]}</span>
                                                <div className="flex-1 bg-gray-200 rounded-full h-4">
                                                    <div
                                                        className="bg-blue-500 h-4 rounded-full transition-all duration-300"
                                                        style={{ width: `${(value / Math.max(...mockEnvironmental.waterPerKg)) * 100}%` }}
                                                    />
                                                </div>
                                                <span className="text-sm font-medium w-8">{value}L</span>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="text-sm text-green-600 flex items-center gap-1">
                                        <TrendingDown className="h-4 w-4" />
                                        22% reduction in water usage
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Circularity % (gauge) */}
                        <div className="rounded-lg border bg-card">
                            <div className="flex flex-col space-y-1.5 p-6">
                                <div className="flex items-center gap-2 text-base font-medium">
                                    <Target className="h-4 w-4 text-green-600" />
                                    Circularity Gauge
                                </div>
                                <p className="text-sm text-muted-foreground">Overall circular economy performance</p>
                            </div>
                            <div className="p-6 pt-0">
                                <div className="flex flex-col items-center space-y-4">
                                    <div className="relative w-32 h-32">
                                        <div className="w-32 h-32 rounded-full border-8 border-gray-200 relative">
                                            <div
                                                className="absolute inset-0 rounded-full border-8 border-t-transparent border-r-transparent transition-all duration-500 border-green-500"
                                                style={{ transform: `rotate(${(mockEnvironmental.circularityPercentage / 100) * 360}deg)` }}
                                            />
                                            <div className="absolute inset-4 rounded-full bg-card flex items-center justify-center">
                                                <div className="text-center">
                                                    <div className="text-2xl font-bold text-green-600">
                                                        {mockEnvironmental.circularityPercentage}%
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">circular</div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-center">
                                        <Badge variant="default" className="mb-2">Excellent Performance</Badge>
                                        <div className="text-sm text-muted-foreground">
                                            Target: 70% | Current: {mockEnvironmental.circularityPercentage}%
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Hazardous disclosure (table) */}
                        <div className="rounded-lg border bg-card">
                            <div className="flex flex-col space-y-1.5 p-6">
                                <div className="flex items-center gap-2 text-base font-medium">
                                    <AlertTriangle className="h-4 w-4 text-orange-600" />
                                    Hazardous Substances
                                </div>
                                <p className="text-sm text-muted-foreground">Chemical usage and compliance status</p>
                            </div>
                            <div className="p-6 pt-0">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Substance</TableHead>
                                            <TableHead>Usage</TableHead>
                                            <TableHead>Status</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {mockHazardous.map((substance, index) => (
                                            <TableRow key={index}>
                                                <TableCell>
                                                    <div>
                                                        <div className="font-medium">{substance.substance}</div>
                                                        <div className="text-xs text-muted-foreground">{substance.casNumber}</div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="text-sm">
                                                        {substance.usage}/{substance.limit} kg
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">{substance.location}</div>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant={getStatusColor(substance.status)} className="flex items-center gap-1 w-fit">
                                                        {getStatusIcon(substance.status)}
                                                        {substance.status}
                                                    </Badge>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        </div>
                    </div>
                </TabsContent>

                {/* Social (BRSR) Tab */}
                <TabsContent value="social" className="space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="rounded-lg border bg-card">
                            <div className="flex flex-col space-y-1.5 p-6">
                                <div className="flex items-center gap-2 text-base font-medium">
                                    <UserCheck className="h-4 w-4" />
                                    Wage Ratio Analysis
                                </div>
                                <p className="text-sm text-muted-foreground">Actual wage vs minimum wage comparison</p>
                            </div>
                            <div className="p-6 pt-0 space-y-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-muted-foreground">Wage Ratio</span>
                                    <span className="text-2xl font-bold text-green-600">{mockSocial.wageRatio}x</span>
                                </div>
                                <Progress value={(mockSocial.wageRatio / 2) * 100} className="w-full" />
                                <div className="flex justify-between text-sm text-muted-foreground">
                                    <span>Minimum Wage</span>
                                    <span>2x Minimum</span>
                                </div>
                                <div className="text-sm text-green-600">
                                    {mockSocial.wageRatio >= 1.5 ? 'Excellent wage provision' :
                                        mockSocial.wageRatio >= 1.0 ? 'Fair wage provision' : 'Below minimum wage'}
                                </div>
                            </div>
                        </div>

                        <div className="rounded-lg border bg-card">
                            <div className="flex flex-col space-y-1.5 p-6">
                                <div className="flex items-center gap-2 text-base font-medium">
                                    <Users className="h-4 w-4" />
                                    Gender Diversity
                                </div>
                                <p className="text-sm text-muted-foreground">Workforce gender distribution</p>
                            </div>
                            <div className="p-6 pt-0 space-y-4">
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm">Female</span>
                                        <span className="text-sm font-medium">{mockSocial.genderRatio.female}%</span>
                                    </div>
                                    <Progress value={mockSocial.genderRatio.female} className="w-full" />

                                    <div className="flex items-center justify-between">
                                        <span className="text-sm">Male</span>
                                        <span className="text-sm font-medium">{mockSocial.genderRatio.male}%</span>
                                    </div>
                                    <Progress value={mockSocial.genderRatio.male} className="w-full" />

                                    <div className="flex items-center justify-between">
                                        <span className="text-sm">Other</span>
                                        <span className="text-sm font-medium">{mockSocial.genderRatio.other}%</span>
                                    </div>
                                    <Progress value={mockSocial.genderRatio.other} className="w-full" />
                                </div>
                            </div>
                        </div>

                        <div className="rounded-lg border bg-card">
                            <div className="flex flex-col space-y-1.5 p-6">
                                <div className="flex items-center gap-2 text-base font-medium">
                                    <AlertTriangle className="h-4 w-4" />
                                    Safety Incidents
                                </div>
                                <p className="text-sm text-muted-foreground">Workplace safety performance</p>
                            </div>
                            <div className="p-6 pt-0 space-y-4">
                                <div className="text-center">
                                    <div className="text-4xl font-bold text-orange-600">{mockSocial.safetyIncidents}</div>
                                    <div className="text-sm text-muted-foreground">incidents this quarter</div>
                                </div>
                                <div className="text-sm text-center">
                                    {mockSocial.safetyIncidents <= 2 ?
                                        <span className="text-green-600">Within acceptable range</span> :
                                        <span className="text-red-600">Above target threshold</span>
                                    }
                                </div>
                            </div>
                        </div>

                        <div className="rounded-lg border bg-card">
                            <div className="flex flex-col space-y-1.5 p-6">
                                <div className="flex items-center gap-2 text-base font-medium">
                                    <Shield className="h-4 w-4" />
                                    Labour Compliance
                                </div>
                                <p className="text-sm text-muted-foreground">Child and forced labour compliance status</p>
                            </div>
                            <div className="p-6 pt-0 space-y-4">
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm">Child Labour Compliance</span>
                                        <Badge variant={mockSocial.childLabourCompliance ? 'default' : 'destructive'}>
                                            {mockSocial.childLabourCompliance ? <CheckCircle className="h-3 w-3 mr-1" /> : <AlertCircle className="h-3 w-3 mr-1" />}
                                            {mockSocial.childLabourCompliance ? 'Compliant' : 'Non-Compliant'}
                                        </Badge>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <span className="text-sm">Forced Labour Compliance</span>
                                        <Badge variant={mockSocial.forcedLabourCompliance ? 'default' : 'destructive'}>
                                            {mockSocial.forcedLabourCompliance ? <CheckCircle className="h-3 w-3 mr-1" /> : <AlertCircle className="h-3 w-3 mr-1" />}
                                            {mockSocial.forcedLabourCompliance ? 'Compliant' : 'Non-Compliant'}
                                        </Badge>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </TabsContent>

                {/* Governance Tab */}
                <TabsContent value="governance" className="space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="rounded-lg border bg-card">
                            <div className="flex flex-col space-y-1.5 p-6">
                                <div className="flex items-center gap-2 text-base font-medium">
                                    <Award className="h-4 w-4" />
                                    Certification Tracker
                                </div>
                                <p className="text-sm text-muted-foreground">Active certifications and renewal status</p>
                            </div>
                            <div className="p-6 pt-0">
                                <div className="space-y-3">
                                    {mockCertifications.map((cert, index) => (
                                        <div key={index} className="flex items-center justify-between p-3 border border-border rounded-lg">
                                            <div>
                                                <div className="font-medium">{cert.name}</div>
                                                <div className="text-sm text-muted-foreground">
                                                    {cert.issuer} • Expires: {cert.validTo}
                                                </div>
                                            </div>
                                            <Badge variant={getStatusColor(cert.status)}>
                                                {getStatusIcon(cert.status)}
                                                {cert.status}
                                            </Badge>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="rounded-lg border bg-card">
                            <div className="flex flex-col space-y-1.5 p-6">
                                <div className="flex items-center gap-2 text-base font-medium">
                                    <FileCheck className="h-4 w-4" />
                                    Factory Audits Log
                                </div>
                                <p className="text-sm text-muted-foreground">Recent audit results and findings</p>
                            </div>
                            <div className="p-6 pt-0">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Facility</TableHead>
                                            <TableHead>Score</TableHead>
                                            <TableHead>Status</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {mockAudits.map((audit, index) => (
                                            <TableRow key={index}>
                                                <TableCell>
                                                    <div>
                                                        <div className="font-medium">{audit.facility}</div>
                                                        <div className="text-xs text-muted-foreground">{audit.type} • {audit.date}</div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="text-sm">
                                                        {audit.score}/100
                                                        <div className="text-xs text-muted-foreground">{audit.findings} findings</div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant={getStatusColor(audit.status)}>
                                                        {getStatusIcon(audit.status)}
                                                        {audit.status}
                                                    </Badge>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        </div>

                        <div className="rounded-lg border bg-card lg:col-span-2">
                            <div className="flex flex-col space-y-1.5 p-6">
                                <div className="flex items-center gap-2 text-base font-medium">
                                    <RefreshCw className="h-4 w-4" />
                                    Registry Sync Status
                                </div>
                                <p className="text-sm text-muted-foreground">EU ESPR, CPCB, and other regulatory systems</p>
                            </div>
                            <div className="p-6 pt-0">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {mockRegistrySync.map((registry, index) => (
                                        <div key={index} className="flex items-center justify-between p-4 border border-border rounded-lg">
                                            <div>
                                                <div className="font-medium">{registry.registry}</div>
                                                <div className="text-sm text-muted-foreground">
                                                    Last sync: {registry.lastSync}
                                                </div>
                                                <div className="text-xs text-muted-foreground">
                                                    {registry.records} records
                                                </div>
                                            </div>
                                            <Badge variant={getStatusColor(registry.status)}>
                                                {getStatusIcon(registry.status)}
                                                {registry.status}
                                            </Badge>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </TabsContent>

                {/* Ops/SRE Tab */}
                <TabsContent value="ops" className="space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="rounded-lg border bg-card">
                            <div className="flex flex-col space-y-1.5 p-6">
                                <div className="flex items-center gap-2 text-base font-medium">
                                    <Activity className="h-4 w-4" />
                                    Job Success/Failures
                                </div>
                                <p className="text-sm text-muted-foreground">System job execution metrics</p>
                            </div>
                            <div className="p-6 pt-0 space-y-4">
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-muted-foreground">Successful Jobs</span>
                                        <span className="text-lg font-bold text-green-600">{mockOps.jobSuccesses}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-muted-foreground">Failed Jobs</span>
                                        <span className="text-lg font-bold text-red-600">{mockOps.jobFailures}</span>
                                    </div>
                                    <div className="flex items-center justify-between border-t pt-3">
                                        <span className="text-sm font-medium">Success Rate</span>
                                        <span className="text-xl font-bold text-primary">{successRate.toFixed(1)}%</span>
                                    </div>
                                </div>
                                <Progress value={successRate} className="w-full" />
                            </div>
                        </div>

                        <div className="rounded-lg border bg-card">
                            <div className="flex flex-col space-y-1.5 p-6">
                                <div className="flex items-center gap-2 text-base font-medium">
                                    <Database className="h-4 w-4" />
                                    System Metrics
                                </div>
                                <p className="text-sm text-muted-foreground">Data latency and queue depth</p>
                            </div>
                            <div className="p-6 pt-0 space-y-4">
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-muted-foreground">Data Latency</span>
                                        <span className="text-lg font-bold">{mockOps.dataLatency} min</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-muted-foreground">DLQ Depth</span>
                                        <span className={`text-lg font-bold ${mockOps.dlqDepth > 50 ? 'text-red-600' : 'text-green-600'}`}>
                                            {mockOps.dlqDepth}
                                        </span>
                                    </div>
                                </div>
                                <div className="text-sm text-muted-foreground">
                                    {mockOps.dataLatency < 5 ? 'Low latency' : 'High latency'} •
                                    {mockOps.dlqDepth < 20 ? ' Normal queue depth' : ' High queue depth'}
                                </div>
                            </div>
                        </div>

                        <div className="rounded-lg border bg-card lg:col-span-2">
                            <div className="flex flex-col space-y-1.5 p-6">
                                <div className="flex items-center gap-2 text-base font-medium">
                                    <Wifi className="h-4 w-4" />
                                    Connector Health
                                </div>
                                <p className="text-sm text-muted-foreground">Real-time status of system connectors</p>
                            </div>
                            <div className="p-6 pt-0">
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {mockOps.connectorHealth.map((connector, index) => (
                                        <div key={index} className="p-4 border border-border rounded-lg">
                                            <div className="flex items-center justify-between mb-2">
                                                <div className="font-medium">{connector.name}</div>
                                                <Badge variant={getStatusColor(connector.status)}>
                                                    {getStatusIcon(connector.status)}
                                                    {connector.status}
                                                </Badge>
                                            </div>
                                            <div className="text-sm text-muted-foreground space-y-1">
                                                <div>Type: {connector.type}</div>
                                                <div>Uptime: {connector.uptime}%</div>
                                                <div>Last check: {connector.lastCheck}</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    )
}
