import heroEvHub from '../assets/images/hero_ev_charging_hub_1798539307269.jpg';
import acWallbox from '../assets/images/product_ac_wallbox_7kw_1798539309279.jpg';
import acPedestal22kw from '../assets/images/product_ev_wall_22kw_1798542038888.jpg';
import dcFastStation from '../assets/images/product_dc_fast_60kw_1798539308507.jpg';
import dcCompact30kw from '../assets/images/product_dc_compact_30kw_1798542039097.jpg';
import dcUltra120kw from '../assets/images/product_dc_ultra_120kw_1798542038840.jpg';
import portableCharger from '../assets/images/product_portable_ev_charger_1798539310809.jpg';
import cablesConnectors from '../assets/images/product_ev_cables_connectors_1798539310958.jpg';
import adapterKit from '../assets/images/product_ev_adapter_kit_1798542038887.jpg';
import distributionPanel from '../assets/images/product_ev_distribution_panel_1798539310779.jpg';
import solarCanopy from '../assets/images/product_ev_solar_canopy_1798542039055.jpg';
import loadMeter from '../assets/images/product_ev_load_meter_1798542041194.jpg';

export const BRAND_LOGO_URL = `${import.meta.env.BASE_URL}assets/aistudio/WhatsApp_Image_2026-12-29_at_12.53.58_PM_e90f5e50.jpeg`;

export type MediaKey =
  | 'heroEvHub'
  | 'acWallbox'
  | 'acPedestal22kw'
  | 'dcFastStation'
  | 'dcCompact30kw'
  | 'dcUltra120kw'
  | 'portableCharger'
  | 'cablesConnectors'
  | 'adapterKit'
  | 'distributionPanel'
  | 'solarCanopy'
  | 'loadMeter';

export const MEDIA_ASSETS: Record<MediaKey, { src: string; label: string; alt: string }> = {
  heroEvHub: {
    src: heroEvHub,
    label: 'Commercial EV Fast-Charging Hub',
    alt: 'Modern commercial electric vehicle fast-charging hub under a solar canopy',
  },
  acWallbox: {
    src: acWallbox,
    label: 'AC Wallbox EV Charger',
    alt: 'Wall-mounted AC electric vehicle charger with OLED display and Type-2 cable',
  },
  acPedestal22kw: {
    src: acPedestal22kw,
    label: '22 kW AC Pedestal Charger',
    alt: 'Matte charcoal and aluminum 22 kW three-phase commercial AC EV pedestal charger with LED ring',
  },
  dcFastStation: {
    src: dcFastStation,
    label: '60 kW DC Fast Charging Tower',
    alt: 'Floor-standing commercial dual-gun CCS2 60 kW DC fast charging station',
  },
  dcCompact30kw: {
    src: dcCompact30kw,
    label: '30 kW Compact DC Fast Charger',
    alt: 'Compact satin white and navy 30 kW commercial DC fast charger cabinet with CCS2 gun',
  },
  dcUltra120kw: {
    src: dcUltra120kw,
    label: '120 kW Highway Ultra-Fast DC Station',
    alt: 'Tall dual-gun CCS2 120 kW ultra-fast highway DC charging tower with LCD screen',
  },
  portableCharger: {
    src: portableCharger,
    label: 'Portable EV Charger Unit',
    alt: 'Portable 3.3 kW electric vehicle charger with digital control box and 16A plug',
  },
  cablesConnectors: {
    src: cablesConnectors,
    label: 'EV Cables & Connectors Kit',
    alt: 'Heavy-duty Type-2 EV charging cable, CCS2 connector, wall holster, and carry case',
  },
  adapterKit: {
    src: adapterKit,
    label: 'CCS2 / Type-2 EV Adapter Kit',
    alt: 'Heavy-duty CCS2 and Type-2 EV charging adapters arranged with rugged carry case',
  },
  distributionPanel: {
    src: distributionPanel,
    label: 'EV Distribution Panel & Pedestal',
    alt: 'Industrial EV electrical distribution box with MCB, RCCB, surge protection, and steel pedestal',
  },
  solarCanopy: {
    src: solarCanopy,
    label: 'Solar EV Charging Carport Canopy',
    alt: 'Modern commercial solar-integrated EV charging carport canopy over two parking bays',
  },
  loadMeter: {
    src: loadMeter,
    label: 'Smart EV Dynamic Load Balancer & Meter',
    alt: 'DIN-rail smart EV dynamic load balancing energy meter with split-core CT clamps',
  },
};

export function resolveMediaSrc(imageKeyOrUrl: string): string {
  if (imageKeyOrUrl in MEDIA_ASSETS) {
    return MEDIA_ASSETS[imageKeyOrUrl as MediaKey].src;
  }
  return imageKeyOrUrl;
}
