export type AppPortal = 'customer' | 'admin';

export type CustomerView =
  | 'home'
  | 'products'
  | 'product-detail'
  | 'cart'
  | 'checkout'
  | 'order-confirmation'
  | 'ev-stations'
  | 'account'
  | 'careers'
  | 'contact';

export type AdminView =
  | 'dashboard'
  | 'products'
  | 'categories'
  | 'inventory'
  | 'orders'
  | 'payments'
  | 'enquiries'
  | 'careers'
  | 'customers'
  | 'reports'
  | 'cms';

export type ProductStatus = 'Active' | 'Draft' | 'Inactive' | 'Out of Stock';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageKey: string;
  displayOrder: number;
  active: boolean;
  subcategories: string[];
}

export interface ProductReview {
  id: string;
  customerName: string;
  city: string;
  rating: number;
  title: string;
  comment: string;
  date: string;
  verifiedPurchase: boolean;
  approved: boolean;
}

export interface ProductSpecs {
  chargerCapacity: string;
  chargerType: 'AC' | 'DC' | 'Accessory' | 'Installation';
  connectorType: string;
  inputVoltage: string;
  outputVoltage: string;
  outputPower: string;
  protectionRating: string;
  compatibility: string;
  installationRequirements: string;
  warranty: string;
  packageContents: string[];
}

export interface Product {
  id: string;
  sku: string;
  barcode: string;
  name: string;
  brand: string;
  modelNumber: string;
  categoryId: string;
  subcategory: string;
  shortDescription: string;
  description: string;
  mrp: number;
  sellingPrice: number;
  gstRate: number;
  stock: number;
  openingStock: number;
  reservedStock: number;
  damagedStock: number;
  returnedStock: number;
  minStockLevel: number;
  supplierName: string;
  featured: boolean;
  status: ProductStatus;
  imageKey: string;
  galleryKeys: string[];
  rating: number;
  reviewCount: number;
  deliveryEstimate: string;
  createdAt: string;
  specs: ProductSpecs;
  reviews: ProductReview[];
}

export interface InventoryTransaction {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  type: 'Opening' | 'Purchase In' | 'Order Out' | 'Order Cancelled Return' | 'Adjustment' | 'Damaged';
  quantityChange: number;
  balanceAfter: number;
  reference: string;
  supplier?: string;
  staff: string;
  date: string;
  notes: string;
}

export interface Address {
  id: string;
  label: string;
  customerName: string;
  mobile: string;
  addressLine: string;
  street: string;
  city: string;
  district: string;
  state: string;
  pinCode: string;
  landmark: string;
  isDefault?: boolean;
}

export interface CustomerAccount {
  id: string;
  fullName: string;
  email: string;
  mobile: string;
  passwordHash: string;
  joinedDate: string;
  addresses: Address[];
  wishlist: string[];
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export type OrderStatus =
  | 'Order Placed'
  | 'Order Confirmed'
  | 'Processing'
  | 'Packed'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled'
  | 'Return Requested'
  | 'Refunded';

export type PaymentMethod =
  | 'UPI'
  | 'Google Pay'
  | 'PhonePe'
  | 'Debit Card'
  | 'Credit Card'
  | 'Net Banking'
  | 'Cash on Delivery';

export type PaymentStatus = 'Paid' | 'Pending' | 'Failed' | 'Refunded';

export interface OrderItemSnapshot {
  productId: string;
  sku: string;
  name: string;
  brand: string;
  imageKey: string;
  unitPrice: number;
  mrp: number;
  gstRate: number;
  quantity: number;
  subtotal: number;
}

export interface OrderTrackingEvent {
  status: OrderStatus;
  date: string;
  note: string;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerMobile: string;
  orderDate: string;
  items: OrderItemSnapshot[];
  productTotal: number;
  discountAmount: number;
  couponCode?: string;
  taxAmount: number;
  shippingCharges: number;
  finalAmount: number;
  deliveryAddress: Address;
  paymentMethod: PaymentMethod;
  paymentGateway: 'Razorpay' | 'Cashfree' | 'COD';
  paymentStatus: PaymentStatus;
  gatewayVerified: boolean;
  transactionId: string;
  orderStatus: OrderStatus;
  courierPartner?: string;
  trackingNumber?: string;
  expectedDeliveryDate?: string;
  trackingTimeline: OrderTrackingEvent[];
}

export type EnquiryStatus =
  | 'New'
  | 'Contact Pending'
  | 'Contacted'
  | 'Information Required'
  | 'Documents Pending'
  | 'Under Verification'
  | 'Site Inspection Scheduled'
  | 'Site Inspection Completed'
  | 'Feasibility Approved'
  | 'Quotation Prepared'
  | 'Quotation Sent'
  | 'Negotiation'
  | 'Approved'
  | 'Converted to Project'
  | 'Rejected'
  | 'Closed';

export interface EnquiryDocument {
  id: string;
  name: string;
  category:
    | 'Property Photo'
    | 'Site Image'
    | 'Site Video'
    | 'Ownership / Lease Proof'
    | 'Site Layout'
    | 'Location Document'
    | 'Aadhaar Card'
    | 'PAN Card'
    | 'GST Certificate'
    | 'Business Registration';
  fileType: string;
  fileSizeKB: number;
  uploadedAt: string;
  previewUrl?: string;
}

export interface EnquiryFollowUp {
  id: string;
  date: string;
  staff: string;
  channel: 'Phone Call' | 'WhatsApp' | 'Email' | 'Site Visit' | 'Internal Note';
  statusAfter: EnquiryStatus;
  remarks: string;
  nextFollowUpDate?: string;
}

export interface EnquiryQuotation {
  id: string;
  createdAt: string;
  equipmentCost: number;
  electricalInfraCost: number;
  installationCost: number;
  civilWorkCost: number;
  cablingAndProtectionCost: number;
  transportCost: number;
  gstAmount: number;
  totalEstimatedCost: number;
  validUntil: string;
  preparedBy: string;
  notes: string;
  sentToCustomer: boolean;
}

export interface EvStationEnquiry {
  id: string;
  submittedDate: string;
  fullName: string;
  mobile: string;
  alternateMobile?: string;
  email: string;
  applicantType:
    | 'Individual'
    | 'Company'
    | 'Partnership Firm'
    | 'Property Owner'
    | 'Investor'
    | 'Commercial Establishment';
  companyName?: string;
  businessRegistration?: string;
  contactPerson?: string;
  designation?: string;
  petrolBunkExperience: 'Yes' | 'No';
  petrolBunkDetails?: string;
  aadhaarNumber?: string;
  panNumber?: string;
  hasGst?: 'Yes' | 'No';
  gstNumber?: string;
  ownershipType: 'Own Property' | 'Rental Property' | 'Leased Property' | 'Company-Owned Property';
  propertyType:
    | 'Commercial Land'
    | 'Residential Property'
    | 'Apartment / Complex'
    | 'Highway Property'
    | 'Petrol Pump'
    | 'Shopping Complex'
    | 'Hotel / Restaurant'
    | 'Parking Area'
    | 'Industrial Property'
    | 'Other';
  areaClassification: 'City' | 'Town' | 'Village';
  totalLandArea: string;
  availableArea: string;
  areaUnit: 'Square Feet' | 'Square Metres' | 'Acres';
  address: string;
  street: string;
  city: string;
  district: string;
  state: string;
  pinCode: string;
  googleMapsUrl?: string;
  chargerTypeRequired: 'AC Charger' | 'DC Fast Charger' | 'Both AC and DC';
  intendedUsage: 'Public Charging' | 'Commercial Charging' | 'Private Charging' | 'Fleet Charging' | 'Highway Charging';
  unitsRequired: number;
  preferredCapacity: string;
  parkingSlots: number;
  electricalConnection: string;
  availablePowerCapacity?: string;
  threePhaseAvailable: 'Yes' | 'No' | 'Unknown';
  expectedInstallationDate: string;
  estimatedBudget: string;
  additionalRequirements?: string;
  documents: EnquiryDocument[];
  assignedStaff: string;
  status: EnquiryStatus;
  estimatedCost?: number;
  followUps: EnquiryFollowUp[];
  quotation?: EnquiryQuotation;
}

export interface ProductEnquiry {
  id: string;
  productId?: string;
  productName?: string;
  name: string;
  mobile: string;
  email: string;
  message: string;
  date: string;
  type: 'Product Enquiry' | 'General Contact' | 'Order Support';
}

export type AdminRole =
  | 'Super Admin'
  | 'Product Manager'
  | 'Inventory Manager'
  | 'Order Manager'
  | 'Enquiry Manager'
  | 'Sales Executive'
  | 'Accounts Manager'
  | 'Delivery Manager';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
}

export interface WebsiteContent {
  heroTitle: string;
  heroSubtitle: string;
  promoBanner: string;
  showPromoBanner: boolean;
  aboutHeadline: string;
  aboutText: string;
  contactPhone: string;
  contactWhatsapp: string;
  contactEmail: string;
  officeAddress: string;
  businessHours: string;
  gstin: string;
  faqs: { id: string; question: string; answer: string }[];
  testimonials: {
    id: string;
    name: string;
    role: string;
    organization: string;
    city: string;
    quote: string;
    outcome: string;
  }[];
}

export interface AuditLog {
  id: string;
  timestamp: string;
  staff: string;
  role: AdminRole;
  module: string;
  action: string;
  details: string;
}

export interface Coupon {
  code: string;
  description: string;
  discountType: 'percent' | 'flat';
  value: number;
  minOrderAmount: number;
  active: boolean;
}

export type JobDepartment = 'Marketing' | 'Sales & BD' | 'Technical' | 'Operations';

export interface JobVacancy {
  id: string;
  title: string;
  department: JobDepartment;
  location: string;
  employmentType: 'Full-Time' | 'Part-Time' | 'Field Role' | 'Contract' | 'Internship';
  experienceRequired: string;
  summary: string;
  active: boolean;
  postedDate: string;
}

export interface CareerResumeAttachment {
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  base64Data: string;
}

export type CareerApplicationStatus =
  | 'New'
  | 'Under Review'
  | 'Shortlisted'
  | 'Interview Scheduled'
  | 'Hired'
  | 'Rejected';

export type CareerEmailStatus = 'sent' | 'pending_smtp' | 'failed';

export interface CareerApplication {
  id: string;
  submittedDate: string;
  fullName: string;
  email: string;
  contactNumber: string;
  designation: string;
  currentDesignation?: string;
  experience: string;
  location: string;
  message?: string;
  resume: CareerResumeAttachment;
  status: CareerApplicationStatus;
  emailStatus: CareerEmailStatus;
  emailRecipient: string;
  adminNotes?: string;
}

