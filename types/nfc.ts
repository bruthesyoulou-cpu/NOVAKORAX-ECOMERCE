/**
 * Types TypeScript Stricts pour le Système de Passeports Numériques NFC
 * Novakorax Streetwear & FHT Blockchain Registry
 */

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  description?: string;
  sizes?: string[];
  colors?: string[];
  imageUrl?: string;
  isCollector?: boolean;
  nfcEnabled?: boolean;
  shopName?: string;
  createdAt?: string;
}

export interface ItemCertificate {
  id: string;
  productId: string;
  productName: string;
  category?: string;
  serialNumber: string;
  nfcTagUid: string;
  currentOwnerId?: string | null;
  ownerName?: string;
  blockchainBlockHash: string;
  merkleRoot?: string;
  mintDate: string;
  isAuthentic: boolean;
  isListedForResale: boolean;
  resalePrice?: number;
  resaleRoyaltyPercentage: number;
  pricePaid?: number;
}

export type NFCDigitalPassport = ItemCertificate;

export interface VerificationResponse {
  valid: boolean;
  message: string;
  verifiedAt: string;
  item?: {
    productName: string;
    productCategory: string;
    productImage?: string;
    serialNumber: string;
    nfcTagUid: string;
    blockchainBlockHash: string;
    merkleRoot: string;
    mintDate: string;
    isCollector: boolean;
    isListedForResale: boolean;
    resalePrice?: number;
    resaleRoyaltyPercentage: number;
    provenance: {
      brand: 'Novakorax Haute Couture' | 'Novakorax Streetwear Lab';
      foundation: 'Heaven Terrence Foundation (FHT)';
      authenticityStandard: 'ISO/IEC 14443 Type A (NXP NTAG213)';
      cryptographicSignature: string;
    };
  };
  error?: string;
}

export interface NFCScanPayload {
  nfcTagUid: string;
  serialNumber?: string;
  scannedAt: string;
  deviceInfo?: string;
}

export interface NFCResaleListing {
  passportId: string;
  serialNumber: string;
  resalePrice: number;
  royaltyPercentage: number;
  fhtRoyaltyAmount: number;
  sellerId: string;
}

export interface NFCCreationPayload {
  productId: string;
  serialNumber: string;
  nfcTagUid: string;
  resaleRoyaltyPercentage: number;
  blockchainBlockHash?: string;
}
