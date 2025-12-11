import { useState, useCallback } from 'react'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Badge } from '../components/ui/badge'
import { Switch } from '../components/ui/switch'
import { Checkbox } from '../components/ui/checkbox'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '../components/ui/sheet'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table'
import { Popover, PopoverContent, PopoverTrigger } from '../components/ui/popover'
import {
    Search,
    Bell,
    HelpCircle,
    User,
    Settings,
    MoreHorizontal,
    Plus,
    ChevronRight,
    Filter,
    Download,
    Zap,
    Database,
    MessageSquare,
    Briefcase,
    Globe,
    Code,
    Truck,
    BarChart3,
    CheckCircle,
    AlertCircle,
    Clock,
    Play,
    Pause,
    Edit,
    Trash2,
    Eye,
    Activity,
    Target
} from 'lucide-react'

type Category = 'all' | 'communication' | 'productivity' | 'apis' | 'erp-plm' | 'logistics' | 'data-lakes'

type IntegrationStatus = 'certified' | 'beta' | 'custom' | 'coming-soon'

type ConnectionStatus = 'active' | 'inactive' | 'error' | 'syncing'

interface Integration {
    id: string
    name: string
    description: string
    logo: string
    category: Category
    status: IntegrationStatus
    enabled: boolean
    connectionCount: number
    runs24h: number
    errors24h: number
    avgLatency: number
    connections: Connection[]
}

interface Connection {
    id: string
    name: string
    environment: 'sandbox' | 'production'
    plant: string
    schedule: string
    lastSync: string
    status: ConnectionStatus
    errorRate: number
}

const categories = [
    { id: 'all', label: 'All integrations', icon: Globe },
    { id: 'communication', label: 'Communication', icon: MessageSquare },
    { id: 'productivity', label: 'Productivity', icon: Briefcase },
    { id: 'apis', label: 'APIs', icon: Zap },
    { id: 'erp-plm', label: 'ERP/PLM', icon: Database },
    { id: 'logistics', label: 'Logistics', icon: Truck },
    { id: 'data-lakes', label: 'Data lakes', icon: BarChart3 }
] as const

const mockConnections: Connection[] = [
    {
        id: '1',
        name: 'Production Plant Germany',
        environment: 'production',
        plant: 'DE001',
        schedule: 'Every 15 minutes',
        lastSync: '2024-03-28 15:30',
        status: 'active',
        errorRate: 0.2
    },
    {
        id: '2',
        name: 'Sandbox Testing',
        environment: 'sandbox',
        plant: 'SB001',
        schedule: 'Hourly',
        lastSync: '2024-03-28 14:00',
        status: 'syncing',
        errorRate: 0
    }
]

const mockIntegrations: Integration[] = [
    {
        id: 'sap-s4hana',
        name: 'SAP S/4HANA',
        description: 'Connect core ERP objects (materials, batches, deliveries)',
        logo: '🔷',
        category: 'erp-plm',
        status: 'certified',
        enabled: true,
        connectionCount: 3,
        runs24h: 2847,
        errors24h: 5,
        avgLatency: 245,
        connections: mockConnections
    },
    {
        id: 'sap-ecc',
        name: 'SAP ECC',
        description: 'Legacy plants and modules',
        logo: '🔹',
        category: 'erp-plm',
        status: 'certified',
        enabled: true,
        connectionCount: 2,
        runs24h: 1234,
        errors24h: 12,
        avgLatency: 387,
        connections: []
    },
    {
        id: 'sap-ewm',
        name: 'SAP EWM/TM/APO',
        description: 'Logistics lots and transport legs',
        logo: '🔸',
        category: 'logistics',
        status: 'beta',
        enabled: false,
        connectionCount: 0,
        runs24h: 0,
        errors24h: 0,
        avgLatency: 0,
        connections: []
    },
    {
        id: 'oracle-fusion',
        name: 'Oracle Fusion',
        description: 'Financials/Supply modules',
        logo: '🟠',
        category: 'erp-plm',
        status: 'certified',
        enabled: true,
        connectionCount: 1,
        runs24h: 567,
        errors24h: 2,
        avgLatency: 198,
        connections: []
    },
    {
        id: 'dynamics365',
        name: 'Microsoft Dynamics 365',
        description: 'F&O/Supply Chain',
        logo: '🟦',
        category: 'erp-plm',
        status: 'certified',
        enabled: false,
        connectionCount: 0,
        runs24h: 0,
        errors24h: 0,
        avgLatency: 0,
        connections: []
    },
    {
        id: 'infor-nexus',
        name: 'Infor Nexus',
        description: 'Supply collaboration',
        logo: '🟨',
        category: 'logistics',
        status: 'custom',
        enabled: true,
        connectionCount: 1,
        runs24h: 234,
        errors24h: 1,
        avgLatency: 145,
        connections: []
    },
    {
        id: 'snowflake',
        name: 'Snowflake',
        description: 'Warehouse read',
        logo: '❄️',
        category: 'data-lakes',
        status: 'certified',
        enabled: true,
        connectionCount: 2,
        runs24h: 1456,
        errors24h: 8,
        avgLatency: 89,
        connections: []
    },
    {
        id: 'mulesoft',
        name: 'MuleSoft',
        description: 'iPaaS recipes',
        logo: '🔗',
        category: 'apis',
        status: 'certified',
        enabled: false,
        connectionCount: 0,
        runs24h: 0,
        errors24h: 0,
        avgLatency: 0,
        connections: []
    },
    {
        id: 'kafka',
        name: 'Kafka',
        description: 'Streaming ingest',
        logo: '📡',
        category: 'data-lakes',
        status: 'certified',
        enabled: true,
        connectionCount: 4,
        runs24h: 8943,
        errors24h: 23,
        avgLatency: 56,
        connections: []
    }
]

export function IntegrationsPage() {
    const [selectedCategory, setSelectedCategory] = useState<Category>('all')
    const [searchQuery, setSearchQuery] = useState('')
    const [integrations, setIntegrations] = useState<Integration[]>(mockIntegrations)
    const [selectedIntegrations, setSelectedIntegrations] = useState<string[]>([])
    const [showFilters, setShowFilters] = useState(false)

    const filteredIntegrations = integrations.filter(integration => {
        const matchesCategory = selectedCategory === 'all' || integration.category === selectedCategory
        const matchesSearch = integration.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            integration.description.toLowerCase().includes(searchQuery.toLowerCase())
        return matchesCategory && matchesSearch
    })

    const toggleIntegration = useCallback((integrationId: string) => {
        setIntegrations(prev => prev.map(integration => {
            if (integration.id === integrationId) {
                const newEnabled = !integration.enabled
                // Simulate toast notification
                if (newEnabled) {
                    console.log(`${integration.name} enabled — ${integration.connectionCount} connections`)
                }
                return { ...integration, enabled: newEnabled }
            }
            return integration
        }))
    }, [])

    const getStatusColor = (status: IntegrationStatus) => {
        switch (status) {
            case 'certified': return 'default'
            case 'beta': return 'secondary'
            case 'custom': return 'outline'
            case 'coming-soon': return 'destructive'
            default: return 'outline'
        }
    }

    const getConnectionStatusColor = (status: ConnectionStatus) => {
        switch (status) {
            case 'active': return 'text-green-600'
            case 'inactive': return 'text-gray-400'
            case 'error': return 'text-red-600'
            case 'syncing': return 'text-blue-600'
            default: return 'text-gray-400'
        }
    }

    const getConnectionStatusIcon = (status: ConnectionStatus) => {
        switch (status) {
            case 'active': return <CheckCircle className="h-4 w-4" />
            case 'inactive': return <Pause className="h-4 w-4" />
            case 'error': return <AlertCircle className="h-4 w-4" />
            case 'syncing': return <Clock className="h-4 w-4" />
            default: return <Clock className="h-4 w-4" />
        }
    }

    const toggleSelection = (integrationId: string) => {
        setSelectedIntegrations(prev =>
            prev.includes(integrationId)
                ? prev.filter(id => id !== integrationId)
                : [...prev, integrationId]
        )
    }

    const selectAll = () => {
        setSelectedIntegrations(filteredIntegrations.map(i => i.id))
    }

    const deselectAll = () => {
        setSelectedIntegrations([])
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-lg font-medium text-foreground">Integrations</h1>
                    <p className="text-sm text-muted-foreground">Connect enterprise systems and tools to supercharge your workflow</p>
                </div>

                <div className="flex items-center gap-1">
                    <Badge variant="outline" className="flex items-center gap-1 text-xs">
                        <Zap className="h-3 w-3" />
                        {integrations.filter(i => i.enabled).length} Active
                    </Badge>
                    <Badge variant="outline" className="flex items-center gap-1 text-xs">
                        <Database className="h-3 w-3" />
                        {integrations.reduce((sum, i) => sum + i.connectionCount, 0)} Connections
                    </Badge>
                </div>
            </div>

            {/* Search */}
            <div className="flex items-center gap-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search integrations..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 w-80 bg-white"
                        size="sm"
                    />
                </div>
            </div>

            {/* Category Pills */}
            <div className="flex items-center gap-2 flex-wrap">
                {categories.map((category) => {
                    const IconComponent = category.icon
                    const isActive = selectedCategory === category.id
                    return (
                        <Button
                            key={category.id}
                            variant={isActive ? "default" : "outline"}
                            size="sm"
                            onClick={() => setSelectedCategory(category.id as Category)}
                            className="flex items-center gap-2"
                        >
                            <IconComponent className="h-4 w-4" />
                            {category.label}
                        </Button>
                    )
                })}
            </div>

            {/* Bulk Actions */}
            {selectedIntegrations.length > 0 && (
                <div className="bg-muted/50 border border-border rounded-lg p-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <span className="text-sm font-medium">
                                {selectedIntegrations.length} selected
                            </span>
                            <Button variant="outline" size="sm" onClick={selectAll}>
                                Select All
                            </Button>
                            <Button variant="outline" size="sm" onClick={deselectAll}>
                                Deselect All
                            </Button>
                        </div>
                        <div className="flex items-center gap-2">
                            <Button variant="outline" size="sm">
                                Enable Selected
                            </Button>
                            <Button variant="outline" size="sm">
                                Disable Selected
                            </Button>
                            <Button variant="outline" size="sm">
                                Move to Sandbox
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Grid Layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredIntegrations.map((integration) => (
                    <div
                        key={integration.id}
                        className={`group relative rounded-lg border bg-card p-6 transition-all duration-200 hover:bg-muted/50 cursor-pointer ${integration.enabled ? '' : 'opacity-60'
                            }`}
                    >
                        {/* Selection Checkbox */}
                        <div className="absolute top-4 left-4 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Checkbox
                                checked={selectedIntegrations.includes(integration.id)}
                                onCheckedChange={() => toggleSelection(integration.id)}
                                onClick={(e) => e.stopPropagation()}
                            />
                        </div>

                        {/* Top Row */}
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3 flex-1">
                                <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center text-lg">
                                    {integration.logo}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="text-base font-medium text-foreground truncate">
                                        {integration.name}
                                    </h3>
                                    <p className="text-sm text-muted-foreground line-clamp-1">
                                        {integration.description}
                                    </p>
                                </div>
                            </div>
                            <Switch
                                checked={integration.enabled}
                                onCheckedChange={() => toggleIntegration(integration.id)}
                                onClick={(e) => e.stopPropagation()}
                            />
                        </div>

                        {/* Status Chips */}
                        <div className="flex items-center gap-2 mb-4">
                            <Badge variant={getStatusColor(integration.status)} className="text-xs">
                                {integration.status.replace('-', ' ')}
                            </Badge>
                            {integration.connectionCount > 0 && (
                                <Badge variant="outline" className="text-xs">
                                    {integration.connectionCount} connections
                                </Badge>
                            )}
                        </div>
                        {/* Quick Metrics */}
                        {integration.enabled && (
                            <div className="flex items-center justify-between text-xs text-muted-foreground mb-4">
                                <div className="flex items-center gap-1">
                                    <Activity className="h-3 w-3" />
                                    <span>{integration.runs24h} runs</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <AlertCircle className="h-3 w-3" />
                                    <span>{integration.errors24h} errors</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <Target className="h-3 w-3" />
                                    <span>{integration.avgLatency}ms</span>
                                </div>
                            </div>
                        )}

                        {/* Footer Actions */}
                        <div className="flex items-center justify-between">
                            <Sheet>
                                <SheetTrigger asChild>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="flex items-center gap-2"
                                    >
                                        <Zap className="h-4 w-4" />
                                        Connections
                                    </Button>
                                </SheetTrigger>
                                <SheetContent className="w-[600px] sm:w-[600px]">
                                    <SheetHeader>
                                        <SheetTitle className="flex items-center gap-3">
                                            <span className="text-lg">{integration.logo}</span>
                                            {integration.name}
                                            <Badge variant={integration.enabled ? 'default' : 'secondary'}>
                                                {integration.enabled ? 'Enabled' : 'Disabled'}
                                            </Badge>
                                        </SheetTitle>
                                        <SheetDescription>
                                            Manage connections and view sync status
                                        </SheetDescription>
                                    </SheetHeader>

                                    <div className="mt-6 space-y-6">
                                        {/* Connections Table */}
                                        <div>
                                            <div className="flex items-center justify-between mb-4">
                                                <h3 className="text-base font-medium">Connections</h3>
                                                <Button size="sm">
                                                    <Plus className="h-4 w-4 mr-2" />
                                                    Add Connection
                                                </Button>
                                            </div>

                                            {integration.connections.length > 0 ? (
                                                <Table>
                                                    <TableHeader>
                                                        <TableRow>
                                                            <TableHead>Name</TableHead>
                                                            <TableHead>Environment</TableHead>
                                                            <TableHead>Status</TableHead>
                                                            <TableHead>Actions</TableHead>
                                                        </TableRow>
                                                    </TableHeader>
                                                    <TableBody>
                                                        {integration.connections.map((connection) => (
                                                            <TableRow key={connection.id} className="hover:bg-muted/50">
                                                                <TableCell>
                                                                    <div>
                                                                        <div className="font-medium">{connection.name}</div>
                                                                        <div className="text-sm text-muted-foreground">
                                                                            {connection.plant} • {connection.schedule}
                                                                        </div>
                                                                    </div>
                                                                </TableCell>
                                                                <TableCell>
                                                                    <Badge variant={connection.environment === 'production' ? 'default' : 'secondary'} className="text-xs">
                                                                        {connection.environment}
                                                                    </Badge>
                                                                </TableCell>
                                                                <TableCell>
                                                                    <div className={`flex items-center gap-2 ${getConnectionStatusColor(connection.status)}`}>
                                                                        {getConnectionStatusIcon(connection.status)}
                                                                        <span className="capitalize">{connection.status}</span>
                                                                    </div>
                                                                    <div className="text-xs text-muted-foreground">
                                                                        Last sync: {connection.lastSync}
                                                                    </div>
                                                                </TableCell>
                                                                <TableCell>
                                                                    <div className="flex items-center gap-1">
                                                                        <Button variant="ghost" size="sm">
                                                                            <Edit className="h-3 w-3" />
                                                                        </Button>
                                                                        <Button variant="ghost" size="sm">
                                                                            <Eye className="h-3 w-3" />
                                                                        </Button>
                                                                        <Button variant="ghost" size="sm">
                                                                            <Play className="h-3 w-3" />
                                                                        </Button>
                                                                    </div>
                                                                </TableCell>
                                                            </TableRow>
                                                        ))}
                                                    </TableBody>
                                                </Table>
                                            ) : (
                                                <div className="text-center py-8 text-muted-foreground">
                                                    <Zap className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                                    <p>No connections yet.</p>
                                                    <p className="text-sm">Add your first {integration.name} connection.</p>
                                                </div>
                                            )}
                                        </div>

                                        {/* Footer Actions */}
                                        <div className="flex items-center gap-2 pt-4 border-t">
                                            <Button variant="outline" size="sm">
                                                View Runs
                                            </Button>
                                            <Button variant="outline" size="sm">
                                                Open Mapping
                                            </Button>
                                        </div>
                                    </div>
                                </SheetContent>
                            </Sheet>

                            <div className="flex items-center gap-1">
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button variant="ghost" size="icon" className="h-8 w-8">
                                            <Settings className="h-4 w-4" />
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-80">
                                        <div className="space-y-4">
                                            <div>
                                                <h4 className="font-medium mb-2">Quick Settings</h4>
                                                <div className="space-y-2 text-sm">
                                                    <div className="flex justify-between">
                                                        <span>Auth Method</span>
                                                        <span className="text-muted-foreground">OAuth2</span>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <span>Secret Vault</span>
                                                        <span className="text-green-600">Secure</span>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <span>Default Schedule</span>
                                                        <span className="text-muted-foreground">15 min</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <Dialog>
                                                <DialogTrigger asChild>
                                                    <Button variant="outline" size="sm" className="w-full">
                                                        Open Full Settings
                                                    </Button>
                                                </DialogTrigger>
                                                <DialogContent className="max-w-4xl">
                                                    <DialogHeader>
                                                        <DialogTitle>{integration.name} Settings</DialogTitle>
                                                        <DialogDescription>
                                                            Configure authentication, scope, schedule, and field mapping
                                                        </DialogDescription>
                                                    </DialogHeader>

                                                    <Tabs defaultValue="auth" className="w-full">
                                                        <TabsList className="grid w-full grid-cols-6">
                                                            <TabsTrigger value="auth">Authentication</TabsTrigger>
                                                            <TabsTrigger value="scope">Scope</TabsTrigger>
                                                            <TabsTrigger value="schedule">Schedule</TabsTrigger>
                                                            <TabsTrigger value="mapping">Field Mapping</TabsTrigger>
                                                            <TabsTrigger value="validation">Validation</TabsTrigger>
                                                            <TabsTrigger value="logs">Logs</TabsTrigger>
                                                        </TabsList>

                                                        <TabsContent value="auth" className="space-y-4">
                                                            <div className="grid grid-cols-2 gap-4">
                                                                <div>
                                                                    <label className="text-sm font-medium">Auth Method</label>
                                                                    <select className="w-full mt-1 p-2 border rounded bg-white">
                                                                        <option>OAuth2</option>
                                                                        <option>Basic Auth</option>
                                                                        <option>Certificate</option>
                                                                    </select>
                                                                </div>
                                                                <div>
                                                                    <label className="text-sm font-medium">Client ID</label>
                                                                    <Input className="mt-1 bg-white" placeholder="Enter client ID" />
                                                                </div>
                                                            </div>
                                                        </TabsContent>

                                                        <TabsContent value="scope" className="space-y-4">
                                                            <p className="text-sm text-muted-foreground">Configure data scope and permissions</p>
                                                        </TabsContent>

                                                        <TabsContent value="schedule" className="space-y-4">
                                                            <p className="text-sm text-muted-foreground">Set sync schedule and frequency</p>
                                                        </TabsContent>

                                                        <TabsContent value="mapping" className="space-y-4">
                                                            <p className="text-sm text-muted-foreground">Map source fields to DPP model</p>
                                                        </TabsContent>

                                                        <TabsContent value="validation" className="space-y-4">
                                                            <p className="text-sm text-muted-foreground">Configure data validation rules</p>
                                                        </TabsContent>

                                                        <TabsContent value="logs" className="space-y-4">
                                                            <p className="text-sm text-muted-foreground">View integration logs and errors</p>
                                                        </TabsContent>
                                                    </Tabs>

                                                    <DialogFooter>
                                                        <Button variant="outline">Cancel</Button>
                                                        <Button>Save Changes</Button>
                                                    </DialogFooter>
                                                </DialogContent>
                                            </Dialog>
                                        </div>
                                    </PopoverContent>
                                </Popover>

                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button variant="ghost" size="icon" className="h-8 w-8">
                                            <MoreHorizontal className="h-4 w-4" />
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-48">
                                        <div className="space-y-1">
                                            <Button variant="ghost" size="sm" className="w-full justify-start">
                                                <Edit className="h-4 w-4 mr-2" />
                                                Edit
                                            </Button>
                                            <Button variant="ghost" size="sm" className="w-full justify-start">
                                                <Eye className="h-4 w-4 mr-2" />
                                                View Details
                                            </Button>
                                            <Button variant="ghost" size="sm" className="w-full justify-start">
                                                <Trash2 className="h-4 w-4 mr-2" />
                                                Delete
                                            </Button>
                                        </div>
                                    </PopoverContent>
                                </Popover>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Empty State */}
            {filteredIntegrations.length === 0 && (
                <div className="text-center py-12">
                    <Zap className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                    <h3 className="text-lg font-semibold mb-2">No integrations found</h3>
                    <p className="text-muted-foreground mb-4">
                        Try adjusting your search or category filter
                    </p>
                    <Button onClick={() => { setSearchQuery(''); setSelectedCategory('all') }} size="sm">
                        Clear Filters
                    </Button>
                </div>
            )}
        </div>
    )
}
