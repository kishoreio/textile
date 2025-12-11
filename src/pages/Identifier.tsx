import { useState } from 'react'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { Badge } from '../components/ui/badge'
import { Separator } from '../components/ui/separator'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog'
import { QrCode, Download, ExternalLink, Hash, Link, RefreshCw, Scan, Search } from 'lucide-react'
import QRCode from 'react-qr-code'

export function IdentifierPage() {
    const [passportId] = useState('PP-2024-001234')
    const [status] = useState<'Draft' | 'Verified'>('Draft')
    const [tenant, setTenant] = useState('Production Co.')
    const [environment, setEnvironment] = useState<'Sandbox' | 'Production'>('Sandbox')

    // Product & Parties form state
    const [sku, setSku] = useState('')
    const [gtin, setGtin] = useState('')
    const [batch, setBatch] = useState('')
    const [serial, setSerial] = useState('')
    const [operator, setOperator] = useState('')
    const [facility, setFacility] = useState('')

    // Blockchain state
    const [contentHash] = useState('0x7d865e959b2466918c9863afca942d0fb89d7c9ac0c99bafc3749504ded97730')
    const [txHash] = useState('0x9f2cf0b5c4e8d3a7f6b1e8c2d9a4f7e6b3c8d5a2f9e6b7c4d1a8e5f2b9c6d3a0')
    const [selectedChain, setSelectedChain] = useState<'Polygon' | 'Ethereum'>('Polygon')

    // QR & Share state
    const [qrExpiry, setQrExpiry] = useState('30')

    const handleAnchorNow = () => {
        // This would trigger the signing modal
        console.log('Anchoring to blockchain...')
    }

    const handleReHash = () => {
        console.log('Re-hashing content...')
    }

    const handleDownloadQR = (format: 'PNG' | 'SVG') => {
        console.log(`Downloading QR as ${format}`)
    }

    const validateGTIN = (value: string) => {
        // Basic GTIN validation - should be 8, 12, 13, or 14 digits
        const digits = value.replace(/\D/g, '')
        return [8, 12, 13, 14].includes(digits.length)
    }

    const isFormValid = sku && gtin && validateGTIN(gtin) && operator && facility

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-lg font-medium text-foreground">Core Identifiers</h1>
                    <p className="text-sm text-muted-foreground">Product identifiers and blockchain anchoring</p>
                </div>

                <div className="flex items-center gap-1">
                    <Badge variant={status === 'Verified' ? 'default' : 'secondary'} className="flex items-center gap-1 text-xs">
                        {status}
                    </Badge>
                </div>
            </div>

            {/* Environment Settings */}
            <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                    <Label htmlFor="tenant-select" className="text-sm text-muted-foreground">Tenant:</Label>
                    <Select value={tenant} onValueChange={setTenant}>
                        <SelectTrigger id="tenant-select" className="w-48 bg-white" size="sm">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Production Co.">Production Co.</SelectItem>
                            <SelectItem value="Manufacturing Ltd.">Manufacturing Ltd.</SelectItem>
                            <SelectItem value="Supply Chain Inc.">Supply Chain Inc.</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <Separator orientation="vertical" className="h-6" />

                <div className="flex items-center gap-2">
                    <Label htmlFor="env-select" className="text-sm text-muted-foreground">Environment:</Label>
                    <Select value={environment} onValueChange={(value: 'Sandbox' | 'Production') => setEnvironment(value)}>
                        <SelectTrigger id="env-select" className="w-32 bg-white" size="sm">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Sandbox">Sandbox</SelectItem>
                            <SelectItem value="Production">Production</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div className="text-sm text-muted-foreground">
                    ID: <span className="font-mono text-foreground">{passportId}</span>
                </div>
            </div>

            {/* Product & Parties */}
            <div className="rounded-lg border bg-card">
                <div className="flex flex-col space-y-1.5 p-6">
                    <div className="flex items-center gap-2 text-base font-medium">
                        <Hash className="h-4 w-4" />
                        Product & Parties
                    </div>
                    <p className="text-sm text-muted-foreground">Enter product identifiers and party information</p>
                </div>
                <div className="p-6 pt-0 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="sku">SKU/GTIN</Label>
                            <div className="flex gap-2">
                                <Input
                                    id="sku"
                                    placeholder="Enter SKU or scan barcode"
                                    value={sku}
                                    onChange={(e) => setSku(e.target.value)}
                                    className="bg-white"
                                    size="sm"
                                />
                                <Button variant="outline" size="sm">
                                    <Scan className="h-3 w-3" />
                                </Button>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="gtin">GTIN</Label>
                            <div className="flex gap-2">
                                <Input
                                    id="gtin"
                                    placeholder="14-digit GTIN"
                                    value={gtin}
                                    onChange={(e) => setGtin(e.target.value)}
                                    className={`bg-white ${gtin && !validateGTIN(gtin) ? 'border-destructive' : ''}`}
                                    size="sm"
                                />
                                {gtin && !validateGTIN(gtin) && (
                                    <div className="text-sm text-destructive">Invalid GTIN format</div>
                                )}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="batch">Batch/Serial</Label>
                            <Input
                                id="batch"
                                placeholder="Batch number"
                                value={batch}
                                onChange={(e) => setBatch(e.target.value)}
                                className="bg-white"
                                size="sm"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="serial">Serial Number</Label>
                            <Input
                                id="serial"
                                placeholder="Serial number"
                                value={serial}
                                onChange={(e) => setSerial(e.target.value)}
                                className="bg-white"
                                size="sm"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="operator">Operator (UOI)</Label>
                            <div className="flex gap-2">
                                <Input
                                    id="operator"
                                    placeholder="Search operator by UOI"
                                    value={operator}
                                    onChange={(e) => setOperator(e.target.value)}
                                    className="bg-white"
                                    size="sm"
                                />
                                <Button variant="outline" size="sm">
                                    <Search className="h-3 w-3" />
                                </Button>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="facility">Facility (GLN)</Label>
                            <div className="flex gap-2">
                                <Input
                                    id="facility"
                                    placeholder="Auto-complete facility GLN"
                                    value={facility}
                                    onChange={(e) => setFacility(e.target.value)}
                                    className="bg-white"
                                    size="sm"
                                />
                                <Button variant="outline" size="sm">
                                    <Search className="h-3 w-3" />
                                </Button>
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-2">
                        <Button disabled={!isFormValid} size="sm">
                            Save Product Data
                        </Button>
                        <Button variant="outline" disabled={status === 'Draft'} size="sm">
                            Create Passport
                        </Button>
                    </div>
                </div>
            </div>

            {/* Blockchain Anchor */}
            <div className="rounded-lg border bg-card">
                <div className="flex flex-col space-y-1.5 p-6">
                    <div className="flex items-center gap-2 text-base font-medium">
                        <Link className="h-4 w-4" />
                        Blockchain Anchor
                    </div>
                    <p className="text-sm text-muted-foreground">On-chain verification and content integrity</p>
                </div>
                <div className="p-6 pt-0 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Content Hash (SHA-256)</Label>
                            <div className="flex gap-2">
                                <Input
                                    value={contentHash}
                                    readOnly
                                    className="font-mono text-sm bg-muted"
                                    size="sm"
                                />
                                <Button variant="outline" size="sm" onClick={handleReHash}>
                                    <RefreshCw className="h-3 w-3" />
                                </Button>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="chain-select">Blockchain Network</Label>
                            <Select value={selectedChain} onValueChange={(value: 'Polygon' | 'Ethereum') => setSelectedChain(value)}>
                                <SelectTrigger id="chain-select" className="bg-white" size="sm">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Polygon">Polygon</SelectItem>
                                    <SelectItem value="Ethereum">Ethereum</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2 md:col-span-2">
                            <Label>Transaction Hash</Label>
                            <div className="flex gap-2">
                                <Input
                                    value={txHash}
                                    readOnly
                                    className="font-mono text-sm bg-muted"
                                    size="sm"
                                />
                                <Button variant="outline" size="sm" asChild>
                                    <a href={`https://${selectedChain.toLowerCase()}.etherscan.io/tx/${txHash}`} target="_blank" rel="noopener noreferrer">
                                        <ExternalLink className="h-3 w-3" />
                                    </a>
                                </Button>
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-2">
                        <Dialog>
                            <DialogTrigger asChild>
                                <Button size="sm">
                                    Anchor Now
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-md">
                                <DialogHeader>
                                    <DialogTitle>Confirm Blockchain Anchoring</DialogTitle>
                                    <DialogDescription>
                                        This will create an immutable record of your product data on the {selectedChain} blockchain.
                                        You'll need to sign the transaction with your wallet.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4">
                                    <div className="bg-muted p-4 rounded-md">
                                        <div className="text-sm">
                                            <div><strong>Network:</strong> {selectedChain}</div>
                                            <div><strong>Gas Estimate:</strong> ~0.002 ETH</div>
                                            <div><strong>Content Hash:</strong> {contentHash.slice(0, 20)}...</div>
                                        </div>
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button variant="outline" size="sm">Cancel</Button>
                                    <Button onClick={handleAnchorNow} size="sm">Sign & Anchor</Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>

                        <Button variant="outline" onClick={handleReHash} size="sm">
                            Re-hash Content
                        </Button>
                    </div>
                </div>
            </div>

            {/* QR & Share */}
            <div className="rounded-lg border bg-card">
                <div className="flex flex-col space-y-1.5 p-6">
                    <div className="flex items-center gap-2 text-base font-medium">
                        <QrCode className="h-4 w-4" />
                        QR Code & Sharing
                    </div>
                    <p className="text-sm text-muted-foreground">Generate QR codes and public verification links</p>
                </div>
                <div className="p-6 pt-0 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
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
                            </div>

                            <div className="flex gap-2">
                                <Button variant="outline" onClick={() => handleDownloadQR('PNG')} size="sm">
                                    <Download className="h-3 w-3 mr-1" />
                                    PNG
                                </Button>
                                <Button variant="outline" onClick={() => handleDownloadQR('SVG')} size="sm">
                                    <Download className="h-3 w-3 mr-1" />
                                    SVG
                                </Button>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label>Public Verification Link</Label>
                                <Input
                                    value={`https://verify.dpp.com/passport/${passportId}`}
                                    readOnly
                                    className="font-mono text-sm bg-white"
                                    size="sm"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="expiry-select">Link Expiry</Label>
                                <Select value={qrExpiry} onValueChange={setQrExpiry}>
                                    <SelectTrigger id="expiry-select" className="bg-white" size="sm">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="24">24 hours</SelectItem>
                                        <SelectItem value="168">7 days</SelectItem>
                                        <SelectItem value="720">30 days</SelectItem>
                                        <SelectItem value="8760">1 year</SelectItem>
                                        <SelectItem value="never">Never expires</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Button className="w-full" size="sm">
                                    Generate Public Link
                                </Button>
                                <Button variant="outline" className="w-full" size="sm">
                                    <ExternalLink className="h-3 w-3 mr-1" />
                                    View Public Page
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
