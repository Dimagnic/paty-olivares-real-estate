export type PropertyCategory = 'casa' | 'departamento' | 'terreno' | 'local' | 'oficina';
export type OperationType = 'venta' | 'renta';
export type PropertyStatus = 'disponible' | 'apartada' | 'vendida' | 'rentada' | 'pausada' | 'archivada';
export type LeadStatus = 'nuevo' | 'contactado' | 'en_seguimiento' | 'cerrado' | 'descartado';
export type InquiryType = 'contacto' | 'asesoria' | 'publicar_propiedad' | 'informacion_propiedad' | 'whatsapp';
export type InquiryStatus = 'pendiente' | 'atendida' | 'archivada';

export interface PropertyImage {
  id: string;
  property_id: string;
  storage_path: string | null;
  url: string;
  alt: string | null;
  sort_order: number;
  created_at: string;
}

export interface Property {
  id: string;
  code: string;
  slug: string;
  title: string;
  description: string;
  category: PropertyCategory;
  operation: OperationType;
  price: number;
  currency: 'MXN';
  maintenance_fee: number | null;
  zone: string;
  city: string;
  state: string;
  map_query: string | null;
  land_area: number | null;
  built_area: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  parking: number | null;
  amenities: string[];
  status: PropertyStatus;
  is_published: boolean;
  is_featured: boolean;
  is_demo: boolean;
  cover_image_url: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  property_images?: PropertyImage[];
}

export interface PropertyPrivateDetails {
  property_id: string;
  exact_address: string | null;
  owner_name: string | null;
  owner_phone: string | null;
  owner_email: string | null;
  internal_notes: string | null;
}

export interface PropertyHistory {
  id: number;
  property_id: string;
  change_type: 'alta' | 'estado' | 'precio' | 'publicacion';
  old_value: string | null;
  new_value: string | null;
  changed_at: string;
}

export interface Lead {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  source: InquiryType;
  interest: string | null;
  budget: number | null;
  preferred_zone: string | null;
  status: LeadStatus;
  notes: string | null;
  property_id: string | null;
  last_contact_at: string | null;
  created_at: string;
  updated_at: string;
  properties?: Pick<Property, 'code' | 'title' | 'slug'> | null;
}

export interface Inquiry {
  id: string;
  lead_id: string | null;
  property_id: string | null;
  type: InquiryType;
  message: string | null;
  payload: Record<string, unknown>;
  status: InquiryStatus;
  created_at: string;
  updated_at: string;
  leads?: Pick<Lead, 'id' | 'full_name' | 'email' | 'phone'> | null;
  properties?: Pick<Property, 'code' | 'title' | 'slug'> | null;
}

export interface SiteSettings {
  id: number;
  brand_name: string;
  slogan: string;
  agent_name: string;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  public_address: string | null;
  office_hours: string | null;
  facebook_url: string | null;
  instagram_url: string | null;
  youtube_url: string | null;
  linkedin_url: string | null;
  tiktok_url: string | null;
  hero_title: string | null;
  hero_subtitle: string | null;
  hero_image_url: string | null;
  agent_photo_url: string | null;
  about_text: string | null;
  whatsapp_greeting: string | null;
  whatsapp_property_template: string | null;
  maps_query: string | null;
  seo_description: string | null;
  updated_at: string;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  role: 'admin' | 'user';
}
