import { useState } from 'react'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { Badge } from '../components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '../components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '../components/ui/popover'
import {
    Truck,
    Train,
    Plane,
    Ship,
    MapPin,
    Calculator,
    Route,
    Plus,
    Trash2,
    Navigation,
    Warehouse,
    Globe,
    Fuel,
    BarChart3,
    ArrowRight,
    CheckIcon,
    ChevronsUpDown
} from 'lucide-react'
import { cn } from '../lib/utils'

type TransportMode = 'road' | 'rail' | 'air' | 'sea'
type Region = 'europe' | 'north-america' | 'asia-pacific' | 'latin-america' | 'africa' | 'middle-east'

interface LogisticsData {
    origin: string
    destination: string
    warehouseGln: string
    region: Region
    legs: JourneyLeg[]
    totalDistance: number
    totalWeight: number
    totalVolume: number
    totalEmissions: number
}

interface JourneyLeg {
    id: string
    mode: TransportMode
    distance: number
    weight: number
    volume: number
    origin: string
    destination: string
    emissions: number
    emissionFactor: number
}

interface EmissionFactor {
    mode: TransportMode
    region: Region
    factor: number // gCO2/ton-km
    unit: string
}

interface Warehouse {
    gln: string
    name: string
    location: string
    region: Region
}

const mockWarehouses: Warehouse[] = [
    { gln: '1234567890123', name: 'Hamburg Distribution Center', location: 'Hamburg, Germany', region: 'europe' },
    { gln: '2345678901234', name: 'LA Logistics Hub', location: 'Los Angeles, USA', region: 'north-america' },
    { gln: '3456789012345', name: 'Shanghai Port Warehouse', location: 'Shanghai, China', region: 'asia-pacific' },
    { gln: '4567890123456', name: 'São Paulo Distribution', location: 'São Paulo, Brazil', region: 'latin-america' },
    { gln: '5678901234567', name: 'Dubai Logistics Center', location: 'Dubai, UAE', region: 'middle-east' }
]

const emissionFactors: EmissionFactor[] = [
    // Europe
    { mode: 'road', region: 'europe', factor: 62, unit: 'gCO2/ton-km' },
    { mode: 'rail', region: 'europe', factor: 25, unit: 'gCO2/ton-km' },
    { mode: 'air', region: 'europe', factor: 500, unit: 'gCO2/ton-km' },
    { mode: 'sea', region: 'europe', factor: 15, unit: 'gCO2/ton-km' },

    // North America
    { mode: 'road', region: 'north-america', factor: 89, unit: 'gCO2/ton-km' },
    { mode: 'rail', region: 'north-america', factor: 21, unit: 'gCO2/ton-km' },
    { mode: 'air', region: 'north-america', factor: 520, unit: 'gCO2/ton-km' },
    { mode: 'sea', region: 'north-america', factor: 12, unit: 'gCO2/ton-km' },

    // Asia Pacific
    { mode: 'road', region: 'asia-pacific', factor: 95, unit: 'gCO2/ton-km' },
    { mode: 'rail', region: 'asia-pacific', factor: 45, unit: 'gCO2/ton-km' },
    { mode: 'air', region: 'asia-pacific', factor: 480, unit: 'gCO2/ton-km' },
    { mode: 'sea', region: 'asia-pacific', factor: 18, unit: 'gCO2/ton-km' },

    // Latin America
    { mode: 'road', region: 'latin-america', factor: 110, unit: 'gCO2/ton-km' },
    { mode: 'rail', region: 'latin-america', factor: 35, unit: 'gCO2/ton-km' },
    { mode: 'air', region: 'latin-america', factor: 550, unit: 'gCO2/ton-km' },
    { mode: 'sea', region: 'latin-america', factor: 20, unit: 'gCO2/ton-km' },

    // Middle East
    { mode: 'road', region: 'middle-east', factor: 78, unit: 'gCO2/ton-km' },
    { mode: 'rail', region: 'middle-east', factor: 30, unit: 'gCO2/ton-km' },
    { mode: 'air', region: 'middle-east', factor: 490, unit: 'gCO2/ton-km' },
    { mode: 'sea', region: 'middle-east', factor: 16, unit: 'gCO2/ton-km' },

    // Africa
    { mode: 'road', region: 'africa', factor: 125, unit: 'gCO2/ton-km' },
    { mode: 'rail', region: 'africa', factor: 40, unit: 'gCO2/ton-km' },
    { mode: 'air', region: 'africa', factor: 600, unit: 'gCO2/ton-km' },
    { mode: 'sea', region: 'africa', factor: 22, unit: 'gCO2/ton-km' }
]

const cities = [
    'Hamburg, Germany',
    'Los Angeles, USA',
    'Shanghai, China',
    'São Paulo, Brazil',
    'Dubai, UAE',
    'Lagos, Nigeria',
    'Mumbai, India',
    'London, UK',
    'New York, USA',
    'Tokyo, Japan'
]

export function LogisticsAndDistributionPage() {
    const [logisticsData, setLogisticsData] = useState<LogisticsData>({
        origin: '',
        destination: '',
        warehouseGln: '',
        region: 'europe',
        legs: [],
        totalDistance: 0,
        totalWeight: 0,
        totalVolume: 0,
        totalEmissions: 0
    })

    const [newLeg, setNewLeg] = useState<Partial<JourneyLeg>>({
        mode: 'road',
        distance: 0,
        weight: 0,
        volume: 0,
        origin: '',
        destination: ''
    })

    const [openOrigin, setOpenOrigin] = useState(false)
    const [openDestination, setOpenDestination] = useState(false)
    const [openWarehouse, setOpenWarehouse] = useState(false)

    const getEmissionFactor = (mode: TransportMode, region: Region): number => {
        const factor = emissionFactors.find(f => f.mode === mode && f.region === region)
        return factor?.factor || 0
    }

    const calculateEmissions = (distance: number, weight: number, mode: TransportMode, region: Region): number => {
        const factor = getEmissionFactor(mode, region)
        return (distance * weight * factor) / 1000 // Convert to kgCO2
    }

    const addJourneyLeg = () => {
        if (!newLeg.mode || !newLeg.distance || !newLeg.weight || !newLeg.origin || !newLeg.destination) {
            return
        }

        const emissionFactor = getEmissionFactor(newLeg.mode!, logisticsData.region)
        const emissions = calculateEmissions(newLeg.distance!, newLeg.weight!, newLeg.mode!, logisticsData.region)

        const leg: JourneyLeg = {
            id: String(Date.now()),
            mode: newLeg.mode!,
            distance: newLeg.distance!,
            weight: newLeg.weight!,
            volume: newLeg.volume || 0,
            origin: newLeg.origin!,
            destination: newLeg.destination!,
            emissions,
            emissionFactor
        }

        const updatedLegs = [...logisticsData.legs, leg]
        const totalDistance = updatedLegs.reduce((sum, leg) => sum + leg.distance, 0)
        const totalWeight = updatedLegs.reduce((sum, leg) => sum + leg.weight, 0)
        const totalVolume = updatedLegs.reduce((sum, leg) => sum + leg.volume, 0)
        const totalEmissions = updatedLegs.reduce((sum, leg) => sum + leg.emissions, 0)

        setLogisticsData({
            ...logisticsData,
            legs: updatedLegs,
            totalDistance,
            totalWeight,
            totalVolume,
            totalEmissions
        })

        // Reset new leg form
        setNewLeg({
            mode: 'road',
            distance: 0,
            weight: 0,
            volume: 0,
            origin: '',
            destination: ''
        })
    }

    const removeLeg = (legId: string) => {
        const updatedLegs = logisticsData.legs.filter(leg => leg.id !== legId)
        const totalDistance = updatedLegs.reduce((sum, leg) => sum + leg.distance, 0)
        const totalWeight = updatedLegs.reduce((sum, leg) => sum + leg.weight, 0)
        const totalVolume = updatedLegs.reduce((sum, leg) => sum + leg.volume, 0)
        const totalEmissions = updatedLegs.reduce((sum, leg) => sum + leg.emissions, 0)

        setLogisticsData({
            ...logisticsData,
            legs: updatedLegs,
            totalDistance,
            totalWeight,
            totalVolume,
            totalEmissions
        })
    }

    const getModeIcon = (mode: TransportMode) => {
        switch (mode) {
            case 'road': return <Truck className="h-4 w-4" />
            case 'rail': return <Train className="h-4 w-4" />
            case 'air': return <Plane className="h-4 w-4" />
            case 'sea': return <Ship className="h-4 w-4" />
        }
    }

    const getModeColor = (mode: TransportMode) => {
        switch (mode) {
            case 'road': return 'bg-blue-500'
            case 'rail': return 'bg-green-500'
            case 'air': return 'bg-purple-500'
            case 'sea': return 'bg-cyan-500'
        }
    }

    const selectedWarehouse = mockWarehouses.find(w => w.gln === logisticsData.warehouseGln)

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-lg font-medium text-foreground">Logistics & Distribution</h1>
                    <p className="text-sm text-muted-foreground">Track transportation modes, routes, and carbon emissions</p>
                </div>

                <div className="flex items-center gap-1">
                    <Badge variant="outline" className="flex items-center gap-1 text-xs">
                        <Route className="h-3 w-3" />
                        {logisticsData.legs.length} Leg{logisticsData.legs.length !== 1 ? 's' : ''}
                    </Badge>
                    <Badge variant="outline" className="flex items-center gap-1 text-xs">
                        <Fuel className="h-3 w-3" />
                        {logisticsData.totalEmissions.toFixed(2)} kg CO₂
                    </Badge>
                </div>
            </div>

            {/* Main Content */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Form */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Basic Information */}
                    <div className="rounded-lg border bg-card">
                        <div className="flex flex-col space-y-1.5 p-6">
                            <div className="flex items-center gap-2 text-base font-medium">
                                <Navigation className="h-4 w-4" />
                                Route Information
                            </div>
                            <p className="text-sm text-muted-foreground">Set origin, destination, and region for emission calculations</p>
                        </div>
                        <div className="p-6 pt-0 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Origin</Label>
                                    <Popover open={openOrigin} onOpenChange={setOpenOrigin}>
                                        <PopoverTrigger asChild>
                                            <Button
                                                variant="outline"
                                                role="combobox"
                                                aria-expanded={openOrigin}
                                                className="w-full justify-between"
                                                size="sm"
                                            >
                                                {logisticsData.origin
                                                    ? logisticsData.origin
                                                    : "Select origin..."}
                                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-full p-0">
                                            <Command>
                                                <CommandInput placeholder="Search cities..." />
                                                <CommandList>
                                                    <CommandEmpty>No city found.</CommandEmpty>
                                                    <CommandGroup>
                                                        {cities.map((city) => (
                                                            <CommandItem
                                                                key={city}
                                                                value={city}
                                                                onSelect={(currentValue) => {
                                                                    setLogisticsData({ ...logisticsData, origin: currentValue })
                                                                    setOpenOrigin(false)
                                                                }}
                                                            >
                                                                <CheckIcon
                                                                    className={cn(
                                                                        "mr-2 h-4 w-4",
                                                                        logisticsData.origin === city ? "opacity-100" : "opacity-0"
                                                                    )}
                                                                />
                                                                {city}
                                                            </CommandItem>
                                                        ))}
                                                    </CommandGroup>
                                                </CommandList>
                                            </Command>
                                        </PopoverContent>
                                    </Popover>
                                </div>

                                <div className="space-y-2">
                                    <Label>Destination</Label>
                                    <Popover open={openDestination} onOpenChange={setOpenDestination}>
                                        <PopoverTrigger asChild>
                                            <Button
                                                variant="outline"
                                                role="combobox"
                                                aria-expanded={openDestination}
                                                className="w-full justify-between"
                                                size="sm"
                                            >
                                                {logisticsData.destination
                                                    ? logisticsData.destination
                                                    : "Select destination..."}
                                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-full p-0">
                                            <Command>
                                                <CommandInput placeholder="Search cities..." />
                                                <CommandList>
                                                    <CommandEmpty>No city found.</CommandEmpty>
                                                    <CommandGroup>
                                                        {cities.map((city) => (
                                                            <CommandItem
                                                                key={city}
                                                                value={city}
                                                                onSelect={(currentValue) => {
                                                                    setLogisticsData({ ...logisticsData, destination: currentValue })
                                                                    setOpenDestination(false)
                                                                }}
                                                            >
                                                                <CheckIcon
                                                                    className={cn(
                                                                        "mr-2 h-4 w-4",
                                                                        logisticsData.destination === city ? "opacity-100" : "opacity-0"
                                                                    )}
                                                                />
                                                                {city}
                                                            </CommandItem>
                                                        ))}
                                                    </CommandGroup>
                                                </CommandList>
                                            </Command>
                                        </PopoverContent>
                                    </Popover>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="region">Region</Label>
                                    <Select
                                        value={logisticsData.region}
                                        onValueChange={(value: Region) => setLogisticsData({ ...logisticsData, region: value })}
                                    >
                                        <SelectTrigger id="region" size="sm">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="europe">Europe</SelectItem>
                                            <SelectItem value="north-america">North America</SelectItem>
                                            <SelectItem value="asia-pacific">Asia Pacific</SelectItem>
                                            <SelectItem value="latin-america">Latin America</SelectItem>
                                            <SelectItem value="africa">Africa</SelectItem>
                                            <SelectItem value="middle-east">Middle East</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label>Warehouse GLN</Label>
                                    <Popover open={openWarehouse} onOpenChange={setOpenWarehouse}>
                                        <PopoverTrigger asChild>
                                            <Button
                                                variant="outline"
                                                role="combobox"
                                                aria-expanded={openWarehouse}
                                                className="w-full justify-between"
                                                size="sm"
                                            >
                                                {selectedWarehouse
                                                    ? `${selectedWarehouse.gln} - ${selectedWarehouse.name}`
                                                    : "Select warehouse..."}
                                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-full p-0">
                                            <Command>
                                                <CommandInput placeholder="Search warehouses..." />
                                                <CommandList>
                                                    <CommandEmpty>No warehouse found.</CommandEmpty>
                                                    <CommandGroup>
                                                        {mockWarehouses.map((warehouse) => (
                                                            <CommandItem
                                                                key={warehouse.gln}
                                                                value={warehouse.gln}
                                                                onSelect={(currentValue) => {
                                                                    setLogisticsData({ ...logisticsData, warehouseGln: currentValue })
                                                                    setOpenWarehouse(false)
                                                                }}
                                                            >
                                                                <CheckIcon
                                                                    className={cn(
                                                                        "mr-2 h-4 w-4",
                                                                        logisticsData.warehouseGln === warehouse.gln ? "opacity-100" : "opacity-0"
                                                                    )}
                                                                />
                                                                <div>
                                                                    <div className="font-medium">{warehouse.gln}</div>
                                                                    <div className="text-sm text-muted-foreground">{warehouse.name}, {warehouse.location}</div>
                                                                </div>
                                                            </CommandItem>
                                                        ))}
                                                    </CommandGroup>
                                                </CommandList>
                                            </Command>
                                        </PopoverContent>
                                    </Popover>
                                    {selectedWarehouse && (
                                        <div className="text-sm text-muted-foreground">
                                            {selectedWarehouse.name}, {selectedWarehouse.location}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Add Journey Leg */}
                    <div className="rounded-lg border bg-card">
                        <div className="flex items-center gap-2 p-6">
                            <Plus className="h-4 w-4" />
                            <h2 className="text-base font-medium">Add Journey Leg</h2>
                        </div>
                        <div className="p-6 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="leg-mode">Transport Mode</Label>
                                    <Select
                                        value={newLeg.mode}
                                        onValueChange={(value: TransportMode) => setNewLeg({ ...newLeg, mode: value })}
                                    >
                                        <SelectTrigger id="leg-mode" size="sm">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="road">
                                                <div className="flex items-center gap-2">
                                                    <Truck className="h-4 w-4" />
                                                    Road Transport
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="rail">
                                                <div className="flex items-center gap-2">
                                                    <Train className="h-4 w-4" />
                                                    Rail Transport
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="air">
                                                <div className="flex items-center gap-2">
                                                    <Plane className="h-4 w-4" />
                                                    Air Transport
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="sea">
                                                <div className="flex items-center gap-2">
                                                    <Ship className="h-4 w-4" />
                                                    Sea Transport
                                                </div>
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="leg-distance">Distance (km)</Label>
                                    <Input
                                        id="leg-distance"
                                        type="number"
                                        min="0"
                                        value={newLeg.distance || ''}
                                        onChange={(e) => setNewLeg({ ...newLeg, distance: Number(e.target.value) })}
                                        size="sm"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="leg-weight">Weight (tons)</Label>
                                    <Input
                                        id="leg-weight"
                                        type="number"
                                        min="0"
                                        step="0.1"
                                        value={newLeg.weight || ''}
                                        onChange={(e) => setNewLeg({ ...newLeg, weight: Number(e.target.value) })}
                                        size="sm"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="leg-volume">Volume (m³)</Label>
                                    <Input
                                        id="leg-volume"
                                        type="number"
                                        min="0"
                                        step="0.1"
                                        value={newLeg.volume || ''}
                                        onChange={(e) => setNewLeg({ ...newLeg, volume: Number(e.target.value) })}
                                        size="sm"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="leg-origin">From</Label>
                                    <Input
                                        id="leg-origin"
                                        placeholder="Origin location"
                                        value={newLeg.origin || ''}
                                        onChange={(e) => setNewLeg({ ...newLeg, origin: e.target.value })}
                                        size="sm"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="leg-destination">To</Label>
                                    <Input
                                        id="leg-destination"
                                        placeholder="Destination location"
                                        value={newLeg.destination || ''}
                                        onChange={(e) => setNewLeg({ ...newLeg, destination: e.target.value })}
                                        size="sm"
                                    />
                                </div>
                            </div>

                            <div className="flex items-center gap-4">
                                <Button onClick={addJourneyLeg} size="sm">
                                    Add Leg
                                </Button>

                                {newLeg.mode && newLeg.distance && newLeg.weight ? (
                                    <div className="text-sm text-muted-foreground">
                                        Estimated emissions: {calculateEmissions(
                                            newLeg.distance!,
                                            newLeg.weight!,
                                            newLeg.mode!,
                                            logisticsData.region
                                        ).toFixed(2)} kg CO₂
                                        <span className="ml-2">
                                            (Factor: {getEmissionFactor(newLeg.mode!, logisticsData.region)} gCO₂/ton-km)
                                        </span>
                                    </div>
                                ) : null}
                            </div>
                        </div>
                    </div>

                    {/* Multi-leg Journey Table */}
                    {logisticsData.legs.length > 0 && (
                        <div className="rounded-lg border bg-card">
                            <div className="flex items-center gap-2 p-6">
                                <Route className="h-4 w-4" />
                                <h2 className="text-base font-medium">Journey Legs</h2>
                            </div>
                            <div className="p-6">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Mode</TableHead>
                                            <TableHead>Route</TableHead>
                                            <TableHead>Distance</TableHead>
                                            <TableHead>Weight</TableHead>
                                            <TableHead>Volume</TableHead>
                                            <TableHead>Emissions</TableHead>
                                            <TableHead>Factor</TableHead>
                                            <TableHead></TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {logisticsData.legs.map((leg) => (
                                            <TableRow key={leg.id}>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        <div className={`p-1 rounded ${getModeColor(leg.mode)}`}>
                                                            {getModeIcon(leg.mode)}
                                                        </div>
                                                        <span className="capitalize">{leg.mode}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-1 text-sm">
                                                        <span>{leg.origin}</span>
                                                        <ArrowRight className="h-3 w-3 text-muted-foreground" />
                                                        <span>{leg.destination}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>{leg.distance} km</TableCell>
                                                <TableCell>{leg.weight} tons</TableCell>
                                                <TableCell>{leg.volume} m³</TableCell>
                                                <TableCell className="font-medium">{leg.emissions.toFixed(2)} kg CO₂</TableCell>
                                                <TableCell className="text-sm text-muted-foreground">
                                                    {leg.emissionFactor} gCO₂/ton-km
                                                </TableCell>
                                                <TableCell>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => removeLeg(leg.id)}
                                                    >
                                                        <Trash2 className="h-3 w-3" />
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Column - Widgets */}
                <div className="space-y-6">
                    {/* Route Map */}
                    <div className="rounded-lg border bg-card">
                        <div className="flex items-center gap-2 p-6">
                            <MapPin className="h-4 w-4" />
                            <h2 className="text-base font-medium">Route Map</h2>
                        </div>
                        <div className="p-6">
                            <div className="bg-muted rounded-lg p-8 text-center space-y-4">
                                <Globe className="h-16 w-16 mx-auto text-muted-foreground" />
                                <div className="space-y-2">
                                    <div className="font-medium">Route Visualization</div>
                                    <div className="text-sm text-muted-foreground">
                                        {logisticsData.origin && logisticsData.destination
                                            ? `${logisticsData.origin} → ${logisticsData.destination}`
                                            : 'Select origin and destination to view route'
                                        }
                                    </div>
                                    {logisticsData.legs.length > 0 && (
                                        <div className="text-xs text-muted-foreground">
                                            {logisticsData.legs.length} transportation leg{logisticsData.legs.length !== 1 ? 's' : ''}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* CO₂ Calculator */}
                    <div className="rounded-lg border bg-card">
                        <div className="flex items-center gap-2 p-6">
                            <Calculator className="h-4 w-4" />
                            <h2 className="text-base font-medium">CO₂ Calculator</h2>
                        </div>
                        <div className="p-6 space-y-4">
                            <div className="space-y-3">
                                <div className="text-sm font-medium">Regional Emission Factors ({logisticsData.region})</div>
                                {(['road', 'rail', 'air', 'sea'] as TransportMode[]).map((mode) => {
                                    const factor = getEmissionFactor(mode, logisticsData.region)
                                    return (
                                        <div key={mode} className="flex items-center justify-between p-2 border border-border rounded hover:bg-muted/50">
                                            <div className="flex items-center gap-2">
                                                <div className={`p-1 rounded ${getModeColor(mode)}`}>
                                                    {getModeIcon(mode)}
                                                </div>
                                                <span className="capitalize text-sm">{mode}</span>
                                            </div>
                                            <span className="text-sm font-medium">{factor} gCO₂/ton-km</span>
                                        </div>
                                    )
                                })}
                            </div>

                            <div className="pt-3 border-t border-border">
                                <div className="space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">Total Distance:</span>
                                        <span className="font-medium">{logisticsData.totalDistance} km</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">Total Weight:</span>
                                        <span className="font-medium">{logisticsData.totalWeight} tons</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">Total Volume:</span>
                                        <span className="font-medium">{logisticsData.totalVolume} m³</span>
                                    </div>
                                    <div className="flex justify-between text-base font-semibold pt-2 border-t border-border">
                                        <span>Total Emissions:</span>
                                        <span className="text-red-600">{logisticsData.totalEmissions.toFixed(2)} kg CO₂</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Mode Distribution */}
                    <div className="rounded-lg border bg-card">
                        <div className="flex items-center gap-2 p-6">
                            <BarChart3 className="h-4 w-4" />
                            <h2 className="text-base font-medium">Transport Mode Distribution</h2>
                        </div>
                        <div className="p-6 space-y-3">
                            {logisticsData.legs.length > 0 ? (
                                <>
                                    {(['road', 'rail', 'air', 'sea'] as TransportMode[]).map((mode) => {
                                        const modeLegs = logisticsData.legs.filter(leg => leg.mode === mode)
                                        const modeDistance = modeLegs.reduce((sum, leg) => sum + leg.distance, 0)
                                        const modeEmissions = modeLegs.reduce((sum, leg) => sum + leg.emissions, 0)
                                        const percentage = logisticsData.totalDistance > 0
                                            ? (modeDistance / logisticsData.totalDistance) * 100
                                            : 0

                                        if (modeLegs.length === 0) return null

                                        return (
                                            <div key={mode} className="space-y-2">
                                                <div className="flex items-center justify-between text-sm">
                                                    <div className="flex items-center gap-2">
                                                        <div className={`p-1 rounded ${getModeColor(mode)}`}>
                                                            {getModeIcon(mode)}
                                                        </div>
                                                        <span className="capitalize">{mode}</span>
                                                    </div>
                                                    <span className="font-medium">{percentage.toFixed(1)}%</span>
                                                </div>
                                                <div className="h-2 bg-gray-200 rounded-full">
                                                    <div
                                                        className={`h-2 rounded-full transition-all duration-300 ${getModeColor(mode)}`}
                                                        style={{ width: `${percentage}%` }}
                                                    />
                                                </div>
                                                <div className="flex justify-between text-xs text-muted-foreground">
                                                    <span>{modeDistance} km</span>
                                                    <span>{modeEmissions.toFixed(2)} kg CO₂</span>
                                                </div>
                                            </div>
                                        )
                                    })}
                                </>
                            ) : (
                                <div className="text-center text-sm text-muted-foreground py-4">
                                    Add journey legs to see transport mode distribution
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Warehouse Info */}
                    {selectedWarehouse && (
                        <div className="rounded-lg border bg-card">
                            <div className="flex items-center gap-2 p-6">
                                <Warehouse className="h-4 w-4" />
                                <h2 className="text-base font-medium">Warehouse Details</h2>
                            </div>
                            <div className="p-6 space-y-3">
                                <div className="space-y-2">
                                    <div className="text-sm">
                                        <span className="text-muted-foreground">GLN:</span>
                                        <span className="ml-2 font-mono">{selectedWarehouse.gln}</span>
                                    </div>
                                    <div className="text-sm">
                                        <span className="text-muted-foreground">Name:</span>
                                        <span className="ml-2 font-medium">{selectedWarehouse.name}</span>
                                    </div>
                                    <div className="text-sm">
                                        <span className="text-muted-foreground">Location:</span>
                                        <span className="ml-2">{selectedWarehouse.location}</span>
                                    </div>
                                    <div className="text-sm">
                                        <span className="text-muted-foreground">Region:</span>
                                        <Badge variant="outline" className="ml-2 capitalize">
                                            {selectedWarehouse.region.replace('-', ' ')}
                                        </Badge>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-2">
                <Button variant="outline" size="sm">Save Route</Button>
                <Button size="sm">Calculate Total Emissions</Button>
            </div>
        </div>
    )
}
