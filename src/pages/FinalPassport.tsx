import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Share2, Download, Recycle, Info, Clock, FileText, Layers, Hand, Truck, RotateCcw, MapPin, Edit, DollarSign, ThumbsUp } from "lucide-react"
import { FaFacebook, FaInstagram, FaTwitter, FaLinkedin } from "react-icons/fa"
import { useState } from "react"
import QRCode from 'react-qr-code'

export function FinalPassport() {
    const [activeSection, setActiveSection] = useState('details')

    const productData = {
        name: "Patagonia Organic Cotton Tee",
        subtitle: "Digital product passport",
        passportId: "#TS001-ACME-ORG",
        gtin: "07314781685466",
        productId: "/01/07314781685466/21/002",
        articleNumber: "3000681",
        category: "Apparel",
        size: "M",
        color: "Navy Blue",
        orderNumber: "172331",
        productionDate: "2024-06-25",
        manufacturer: "Patagonia Inc.",
        country: "🇨🇳",
        weight: "180g",
        about: "The Patagonia Organic Cotton Tee embodies the brand's commitment to environmental responsibility. Made from 100% organic cotton grown without harmful pesticides, this classic tee offers comfort and durability while supporting regenerative agriculture practices.",

        // Detailed specifications
        specifications: [
            "100% organic cotton construction for comfort and breathability",
            "Classic crew neck design with ribbed collar",
            "Reinforced shoulder seams for durability",
            "Side-seamed construction for better fit",
            "Pre-shrunk fabric to maintain shape after washing",
            "Soft hand feel with natural cotton texture",
            "Machine washable at 30°C for easy care",
            "Colorfast dyes that won't fade easily",
            "Ethically sourced organic cotton",
            "Made in certified sustainable facilities",
            "Oeko-Tex Standard 100 certified",
            "Fair Trade certified production",
            "Biodegradable materials at end of life"
        ],

        // Materials composition
        materials: {
            mainFabric: "100% organic cotton",
            lining: "Not applicable",
            recycledContent: "Yes",
            recycledShare: "25%",
            recycledInput: "Recycled cotton fiber"
        },

        // Composition data from screenshot
        composition: [
            { material: "Organic Cotton", percentage: 75 },
            { material: "Recycled Cotton", percentage: 25 }
        ],

        // Recycled materials percentage
        recycledPercentage: 25,

        // Care instructions
        careInstructions: [
            "Machine wash cold (30°C) with similar colors",
            "Use gentle cycle for best results",
            "Do not bleach or use fabric softener",
            "Tumble dry on low heat or air dry",
            "Iron on medium heat if needed",
            "Do not dry clean"
        ],

        // Supply chain
        supplyChain: {
            supplierName: "Organic Cotton Suppliers Ltd",
            supplierLocation: "Fuzhou",
            country: "China",
            dyeingPrinting: "Turkey",
            weavingKnitting: "India",
            assembly: "Bangladesh",
            finalAssembly: "Acme Textiles Ltd, China"
        },

        // Sustainability
        sustainability: {
            harmfulSubstances: "No",
            circularity: "Find ways to extend the life cycle of your t-shirt with our textile recycling program. Return your worn garment for recycling into new textile products.",
            endOfLife: "When this t-shirt reaches end of life, it can be recycled into new cotton fiber or composted as it's made from natural materials. Scan the QR code for recycling instructions."
        },

        // Environmental impact
        environmental: {
            climate: {
                value: 8, unit: "kgCO2e", segments: [
                    { name: "Materials", value: 4, color: "bg-blue-500" },
                    { name: "Processing", value: 2, color: "bg-orange-500" },
                    { name: "Manufacturing", value: 1.5, color: "bg-green-500" },
                    { name: "Distribution", value: 0.5, color: "bg-yellow-500" }
                ]
            },
            water: {
                value: 2000, unit: "Litres", segments: [
                    { name: "Materials", value: 1200, color: "bg-blue-500" },
                    { name: "Processing", value: 600, color: "bg-orange-500" },
                    { name: "Manufacturing", value: 180, color: "bg-green-500" },
                    { name: "Distribution", value: 20, color: "bg-yellow-500" }
                ]
            },
            energy: {
                value: 18, unit: "kWh", segments: [
                    { name: "Materials", value: 9, color: "bg-blue-500" },
                    { name: "Processing", value: 5, color: "bg-orange-500" },
                    { name: "Manufacturing", value: 3, color: "bg-green-500" },
                    { name: "Distribution", value: 1, color: "bg-yellow-500" }
                ]
            }
        },

        // Certificates
        certificates: [
            { name: "GLOBAL ORGANIC TEXTILE STANDARD", short: "GOTS", color: "green" },
            { name: "OEKO-TEX STANDARD 100", short: "OEKO", color: "blue" },
            { name: "FAIR TRADE", short: "FAIR", color: "green" }
        ],

        // Owner history and resale
        ownerHistory: {
            currentOwner: "John Doe",
            purchaseDate: "2024-01-15",
            resalePrice: "125 SEK",
            condition: "Excellent"
        },

        // Origin data from screenshot
        origin: [
            { part: "Cotton Fiber", materialOrigin: "India", materialFlag: "🇮🇳", manufacturer: "Organic Cotton Suppliers Ltd", manufacturerFlag: "🇨🇳" },
            { part: "Yarn Production", materialOrigin: "Turkey", materialFlag: "🇹🇷", manufacturer: "Textile Mill Turkey", manufacturerFlag: "🇹🇷" },
            { part: "Fabric Weaving", materialOrigin: "Bangladesh", materialFlag: "🇧🇩", manufacturer: "Bangladesh Textile Co.", manufacturerFlag: "🇧🇩" },
            { part: "Final product assembly", materialOrigin: "", materialFlag: "", manufacturer: "Patagonia Inc.", manufacturerFlag: "🇨🇳" }
        ]
    }

    const navigationButtons = [
        { id: 'details', label: 'Detailed Product info', icon: FileText },
        { id: 'materials', label: 'Materials', icon: Layers },
        { id: 'care', label: 'Wash & Care', icon: Hand },
        { id: 'supply', label: 'Supply chain', icon: Truck },
        { id: 'environment', label: 'Environment', icon: Info },
        { id: 'origin', label: 'Origin', icon: MapPin },
        { id: 'certificates', label: 'Certificates', icon: ThumbsUp },
        { id: 'sustainability', label: 'Circularity & Sustainability', icon: RotateCcw },
        { id: 'recycle', label: 'Recycle info', icon: Recycle }
    ]

    const actionButtons = [
        { id: 'lost', label: 'Lost & found', icon: MapPin },
        { id: 'owner', label: 'Owner history - optional', icon: Edit },
        { id: 'resale', label: `Resale ${productData.ownerHistory.resalePrice} ▾`, icon: DollarSign },
        { id: 'review', label: 'DPP Review', icon: ThumbsUp }
    ]

    const renderSection = () => {
        switch (activeSection) {
            case 'details':
                return (
                    <div className="space-y-6">
                        {/* Product Specifications Table */}
                        <Card className="p-3 sm:p-6 bg-white rounded-lg">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-sm">
                                <div className="space-y-3">
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Article number</span>
                                        <span className="font-semibold">{productData.articleNumber}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">GTIN</span>
                                        <span className="font-semibold">{productData.gtin}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Product ID</span>
                                        <span className="font-semibold">{productData.productId}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Category</span>
                                        <span className="font-semibold">{productData.category}</span>
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Size</span>
                                        <span className="font-semibold">{productData.size}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Color</span>
                                        <span className="font-semibold">{productData.color}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Order number</span>
                                        <span className="font-semibold">{productData.orderNumber}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Production date</span>
                                        <span className="font-semibold">{productData.productionDate}</span>
                                    </div>
                                </div>
                            </div>
                        </Card>

                        {/* Product Info */}
                        <Card className="p-3 sm:p-6 bg-white rounded-lg">
                            <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Product info</h3>
                            <ul className="space-y-2 text-sm">
                                {productData.specifications.map((spec, index) => (
                                    <li key={index} className="flex items-start">
                                        <span className="w-2 h-2 bg-black rounded-full mt-2 mr-3 flex-shrink-0"></span>
                                        <span>{spec}</span>
                                    </li>
                                ))}
                            </ul>
                        </Card>
                    </div>
                )

            case 'materials':
                return (
                    <div className="space-y-6">
                        <Card className="p-3 sm:p-6 bg-white rounded-lg">
                            <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Materials</h3>
                            <div className="space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-sm">
                                    <div>
                                        <span className="text-gray-600">Main fabric:</span>
                                        <span className="font-semibold ml-2">{productData.materials.mainFabric}</span>
                                    </div>
                                    <div>
                                        <span className="text-gray-600">Lining:</span>
                                        <span className="font-semibold ml-2">{productData.materials.lining}</span>
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-sm">
                                    <div>
                                        <span className="text-gray-600">Recycled content:</span>
                                        <span className="font-semibold ml-2">{productData.materials.recycledContent}</span>
                                    </div>
                                    <div>
                                        <span className="text-gray-600">Recycled share:</span>
                                        <span className="font-semibold ml-2">{productData.materials.recycledShare}</span>
                                    </div>
                                </div>
                            </div>
                        </Card>

                        <Card className="p-3 sm:p-6 bg-white rounded-lg">
                            <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Composition</h3>
                            <div className="space-y-2">
                                {productData.composition.map((item, index) => (
                                    <div key={index} className="flex justify-between text-sm">
                                        <span>{item.material}</span>
                                        <span className="font-medium">{item.percentage}%</span>
                                    </div>
                                ))}
                            </div>
                            <a href="#" className="text-sm text-blue-600 underline mt-2 block">View all 10 materials</a>
                        </Card>
                    </div>
                )

            case 'care':
                return (
                    <Card className="p-3 sm:p-6 bg-white rounded-lg">
                        <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Wash & Care</h3>
                        <ul className="space-y-2 text-sm">
                            {productData.careInstructions.map((instruction, index) => (
                                <li key={index} className="flex items-start">
                                    <span className="w-2 h-2 bg-black rounded-full mt-2 mr-3 flex-shrink-0"></span>
                                    <span>{instruction}</span>
                                </li>
                            ))}
                        </ul>
                    </Card>
                )

            case 'supply':
                return (
                    <Card className="p-3 sm:p-6 bg-white rounded-lg">
                        <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Supply chain</h3>
                        <div className="space-y-3 text-sm">
                            <div className="flex justify-between">
                                <span className="text-gray-600">Supplier Name</span>
                                <span className="font-semibold">{productData.supplyChain.supplierName}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Supplier Location</span>
                                <span className="font-semibold">{productData.supplyChain.supplierLocation}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Country</span>
                                <span className="font-semibold">{productData.supplyChain.country}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Dyeing and printing</span>
                                <span className="font-semibold">{productData.supplyChain.dyeingPrinting}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Weaving and knitting</span>
                                <span className="font-semibold">{productData.supplyChain.weavingKnitting}</span>
                            </div>
                        </div>
                    </Card>
                )

            case 'environment':
                return (
                    <Card className="p-3 sm:p-6 bg-white rounded-lg">
                        <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Environment</h3>

                        {/* Climate Change */}
                        <div className="mb-4">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-sm">Climate change</span>
                                <div className="flex items-center gap-1">
                                    <span className="text-sm font-medium">{productData.environmental.climate.value} {productData.environmental.climate.unit}</span>
                                    <Info className="h-3 w-3 text-gray-400" />
                                </div>
                            </div>
                            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                                <div className="h-full flex">
                                    {productData.environmental.climate.segments.map((segment, index) => (
                                        <div key={index} className={`${segment.color} h-full`} style={{ width: `${(segment.value / productData.environmental.climate.value) * 100}%` }}></div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Water Usage */}
                        <div className="mb-4">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-sm">Water usage</span>
                                <div className="flex items-center gap-1">
                                    <span className="text-sm font-medium">{productData.environmental.water.value} {productData.environmental.water.unit}</span>
                                    <Info className="h-3 w-3 text-gray-400" />
                                </div>
                            </div>
                            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                                <div className="h-full flex">
                                    {productData.environmental.water.segments.map((segment, index) => (
                                        <div key={index} className={`${segment.color} h-full`} style={{ width: `${(segment.value / productData.environmental.water.value) * 100}%` }}></div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Energy Usage */}
                        <div className="mb-4">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-sm">Energy usage</span>
                                <div className="flex items-center gap-1">
                                    <span className="text-sm font-medium">{productData.environmental.energy.value} {productData.environmental.energy.unit}</span>
                                    <Info className="h-3 w-3 text-gray-400" />
                                </div>
                            </div>
                            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                                <div className="h-full flex">
                                    {productData.environmental.energy.segments.map((segment, index) => (
                                        <div key={index} className={`${segment.color} h-full`} style={{ width: `${(segment.value / productData.environmental.energy.value) * 100}%` }}></div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Legend */}
                        <div className="flex gap-4 text-xs text-gray-500">
                            <div className="flex items-center gap-1">
                                <div className="w-2 h-2 bg-blue-500 rounded"></div>
                                <span>Materials</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <div className="w-2 h-2 bg-orange-500 rounded"></div>
                                <span>Processing</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <div className="w-2 h-2 bg-green-500 rounded"></div>
                                <span>Manufacturing</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <div className="w-2 h-2 bg-yellow-500 rounded"></div>
                                <span>Distribution</span>
                            </div>
                        </div>
                    </Card>
                )

            case 'origin':
                return (
                    <div className="space-y-6">
                        <Card className="p-3 sm:p-6 bg-white rounded-lg">
                            <h3 className="text-base sm:text-lg font-semibold mb-4 sm:mb-6">Origin</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-6">
                                {productData.origin.map((item, index) => (
                                    <div key={index} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                                        <div className="flex items-center gap-2 mb-3">
                                            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                                <span className="text-xs font-bold text-blue-600">{index + 1}</span>
                                            </div>
                                            <h4 className="font-semibold text-gray-900">{item.part}</h4>
                                        </div>

                                        <div className="space-y-3">
                                            <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                                                <span className="text-sm text-gray-600">Material origin</span>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm font-medium">{item.materialOrigin}</span>
                                                    {item.materialFlag && <span className="text-lg">{item.materialFlag}</span>}
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                                                <span className="text-sm text-gray-600">Manufacturing</span>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm font-medium">{item.manufacturer}</span>
                                                    <span className="text-lg">{item.manufacturerFlag}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </Card>

                        {/* Supply Chain Flow */}
                        <Card className="p-3 sm:p-6 bg-white rounded-lg">
                            <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Supply Chain Flow</h3>
                            <div className="flex items-center justify-between overflow-x-auto pb-2">
                                <div className="flex flex-col items-center">
                                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-2">
                                        <span className="text-lg">🇮🇳</span>
                                    </div>
                                    <span className="text-xs text-center">India<br />Cotton Fiber</span>
                                </div>

                                <div className="flex-1 h-0.5 bg-gray-300 mx-2 sm:mx-4 min-w-[20px]"></div>

                                <div className="flex flex-col items-center">
                                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-2">
                                        <span className="text-lg">🇹🇷</span>
                                    </div>
                                    <span className="text-xs text-center">Turkey<br />Yarn Production</span>
                                </div>

                                <div className="flex-1 h-0.5 bg-gray-300 mx-2 sm:mx-4 min-w-[20px]"></div>

                                <div className="flex flex-col items-center">
                                    <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mb-2">
                                        <span className="text-lg">🇧🇩</span>
                                    </div>
                                    <span className="text-xs text-center">Bangladesh<br />Fabric Weaving</span>
                                </div>

                                <div className="flex-1 h-0.5 bg-gray-300 mx-2 sm:mx-4 min-w-[20px]"></div>

                                <div className="flex flex-col items-center">
                                    <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mb-2">
                                        <span className="text-lg">🇨🇳</span>
                                    </div>
                                    <span className="text-xs text-center">China<br />Final Assembly</span>
                                </div>
                            </div>
                        </Card>
                    </div>
                )

            case 'certificates':
                return (
                    <Card className="p-3 sm:p-6 bg-white rounded-lg">
                        <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Certificates</h3>
                        <div className="flex gap-4">
                            {productData.certificates.map((cert, index) => (
                                <div key={index} className="flex flex-col items-center gap-2">
                                    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white text-xs font-bold ${cert.color === 'green' ? 'bg-green-500' : 'bg-blue-500'}`}>
                                        {cert.short}
                                    </div>
                                    <span className="text-xs text-center">{cert.name}</span>
                                </div>
                            ))}
                        </div>
                    </Card>
                )

            case 'sustainability':
                return (
                    <div className="space-y-6">
                        <Card className="p-3 sm:p-6 bg-white rounded-lg">
                            <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Circularity & Sustainability</h3>
                            <p className="text-sm mb-4">{productData.sustainability.circularity}</p>
                            <p className="text-sm text-blue-600 underline cursor-pointer">Click here to read more!</p>
                        </Card>

                        <Card className="p-3 sm:p-6 bg-white rounded-lg">
                            <div className="flex justify-between items-center">
                                <span className="text-sm">Presence of Harmful Substances</span>
                                <span className="font-semibold">{productData.sustainability.harmfulSubstances}</span>
                            </div>
                        </Card>
                    </div>
                )

            case 'recycle':
                return (
                    <div className="space-y-6">
                        <Card className="p-3 sm:p-6 bg-white rounded-lg">
                            <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Recycle info</h3>
                            <p className="text-sm mb-6">{productData.sustainability.endOfLife}</p>

                            {/* Recycling Process Information */}
                            <div className="space-y-4">
                                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                                    <h4 className="font-semibold text-green-800 mb-2">How to Recycle This T-Shirt:</h4>
                                    <ul className="text-sm text-green-700 space-y-1">
                                        <li>• Check if your local textile recycling program accepts cotton garments</li>
                                        <li>• Remove any non-cotton elements (buttons, tags) before recycling</li>
                                        <li>• Ensure the garment is clean and dry</li>
                                        <li>• Contact Patagonia's Worn Wear program for trade-in options</li>
                                    </ul>
                                </div>

                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                    <h4 className="font-semibold text-blue-800 mb-2">Alternative Disposal Options:</h4>
                                    <ul className="text-sm text-blue-700 space-y-1">
                                        <li>• Compost at home (cotton is biodegradable)</li>
                                        <li>• Donate to local charities or clothing banks</li>
                                        <li>• Upcycle into cleaning rags or craft materials</li>
                                        <li>• Participate in textile take-back programs</li>
                                    </ul>
                                </div>

                                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                                    <h4 className="font-semibold text-yellow-800 mb-2">Environmental Impact:</h4>
                                    <p className="text-sm text-yellow-700">
                                        By recycling this cotton t-shirt, you can prevent it from ending up in landfills and reduce the need for new cotton production, saving approximately 2,700 liters of water and reducing carbon emissions.
                                    </p>
                                </div>
                            </div>
                        </Card>

                        {/* EU DPP Registry */}
                        <div className="flex items-center justify-center space-x-2">
                            <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center">
                                <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                            </div>
                            <span className="text-sm">EU DPP Registry</span>
                        </div>
                    </div>
                )

            default:
                return null
        }
    }

    return (
        <div className="min-h-screen bg-white">
            {/* Header */}
            <header className="sticky top-0 z-50 bg-white border-b">
                <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <img src="/logo-black.png" alt="Aeiforo Logo" className="h-10" />
                    </div>
                    <div className="flex items-center gap-2 sm:gap-4">
                        <Button variant="outline" size="sm" className="text-xs sm:text-sm">
                            <Share2 className="w-4 h-4 mr-1 sm:mr-2" />
                            <span className="hidden sm:inline">Share</span>
                        </Button>
                        <Button variant="outline" size="sm" className="text-xs sm:text-sm">
                            <Download className="w-4 h-4 mr-1 sm:mr-2" />
                            <span className="hidden sm:inline">Download PDF</span>
                        </Button>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-4xl mx-auto px-2 sm:px-4 py-4 sm:py-6">
                {/* Product Header */}
                <div className="mb-6 sm:mb-8">
                    <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 items-start">
                        {/* Product Image */}
                        <div className="w-full sm:flex-[3] h-48 sm:h-64 bg-gradient-to-br from-green-100 to-green-200 rounded-lg flex items-center justify-center">
                            <div className="text-6xl sm:text-9xl">👕</div>
                        </div>

                        {/* QR Code */}
                        <div className="w-full sm:flex-[1] h-48 sm:h-64 bg-white border-2 border-gray-300 rounded-lg flex items-center justify-center">
                            <QRCode
                                value={`https://textile-dpp.vercel.app/final-passport`}
                                size={150}
                                bgColor="#ffffff"
                                fgColor="#000000"
                                style={{ borderRadius: 8, background: '#ffffff', padding: 8 }}
                                className="sm:w-[200px] sm:h-[200px]"
                            />
                        </div>
                    </div>

                    <div className="mt-4">
                        <h1 className="text-2xl font-bold mb-2">{productData.name}</h1>
                        <p className="text-sm text-gray-600 mb-2">{productData.subtitle}</p>
                        <p className="text-sm text-gray-500">No: {productData.articleNumber}</p>
                    </div>
                </div>

                {/* Navigation Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3 mb-4 sm:mb-6">
                    {navigationButtons.map((button) => {
                        const Icon = button.icon
                        return (
                            <Button
                                key={button.id}
                                variant={activeSection === button.id ? "default" : "outline"}
                                className="h-10 sm:h-12 justify-start text-xs sm:text-sm px-2 sm:px-4"
                                onClick={() => setActiveSection(button.id)}
                            >
                                <Icon className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2 flex-shrink-0" />
                                <span className="truncate">{button.label}</span>
                            </Button>
                        )
                    })}
                </div>

                {/* Active Section Content */}
                {renderSection()}

                {/* Recycled Materials Banner */}
                <div className="mt-6 bg-green-100 border border-green-200 rounded-lg p-4 flex items-center gap-3">
                    <Recycle className="h-4 w-4 text-green-600" />
                    <span className="text-sm text-green-700">This product is made of {productData.recycledPercentage}% recycled materials.</span>
                </div>

                {/* Lower Impact Banner */}
                <div className="mt-4 bg-green-100 border border-green-200 rounded-lg p-4 flex items-center gap-3">
                    <Clock className="h-4 w-4 text-green-600" />
                    <span className="text-sm text-green-700">This product has a lower impact than the average cotton t-shirt.</span>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3 mt-6 sm:mt-8">
                    {actionButtons.map((button) => {
                        const Icon = button.icon
                        return (
                            <Button
                                key={button.id}
                                variant="outline"
                                className="h-10 sm:h-12 justify-start text-xs px-2 sm:px-4"
                            >
                                <Icon className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2 flex-shrink-0" />
                                <span className="truncate">{button.label}</span>
                            </Button>
                        )
                    })}
                </div>

                {/* EU DPP Registry */}
                <div className="flex items-center justify-center space-x-2 mt-8">
                    <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center">
                        <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                    </div>
                    <span className="text-sm">EU DPP Registry</span>
                </div>

                {/* Social Media Icons */}
                <div className="flex items-center justify-center space-x-4 mt-8">
                    <FaFacebook className="w-6 h-6 text-black hover:text-blue-600 cursor-pointer" />
                    <FaInstagram className="w-6 h-6 text-black hover:text-pink-600 cursor-pointer" />
                    <FaTwitter className="w-6 h-6 text-black hover:text-blue-400 cursor-pointer" />
                    <FaLinkedin className="w-6 h-6 text-black hover:text-blue-700 cursor-pointer" />
                </div>
            </main>

            {/* Footer */}
            <footer className="border-t bg-white mt-auto">
                <div className="max-w-4xl mx-auto px-4 py-4 flex justify-center items-center">
                    <p className="text-sm text-gray-500">
                        Powered by Aeiforo Textile DPP
                    </p>
                </div>
            </footer>
        </div>
    )
}