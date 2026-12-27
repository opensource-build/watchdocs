import {
  ProxmoxLogo, DockerLogo, CloudflareLogo, CiscoLogo, MikroTikLogo, UnifiLogo, HikvisionLogo, DahuaLogo,
  VPSIcon, CloudIcon, AWSIcon, AzureIcon, GCPIcon,
  RouterIcon, SwitchIcon, FirewallIcon, NVRIcon, AccessPointIcon,
  CCTVIcon, PTZIcon, DomeIcon, AccessControlIcon,
  ServerIcon, PCIcon, LaptopIcon, SmartphoneIcon,
  RackIcon, UPSIcon, PatchPanelIcon,

} from "../diagram-icons";
export interface DeviceType {
  id: string;
  type: string;
  category: "network" | "security" | "compute" | "cloud" | "brand" | "endpoint" | "infrastructure";
  label: string;
  icon: React.FC<{ size?: number; color?: string }>;
  defaultColor: string;
}

// Device catalog
export const DEVICE_CATALOG: readonly DeviceType[] = [
  // Network
  { id: "router", type: "router", category: "network", label: "Router", icon: RouterIcon, defaultColor: "#3b82f6" },
  { id: "switch", type: "switch", category: "network", label: "Switch", icon: SwitchIcon, defaultColor: "#3b82f6" },
  { id: "firewall", type: "firewall", category: "network", label: "Firewall", icon: FirewallIcon, defaultColor: "#dc2626" },
  { id: "access_point", type: "access_point", category: "network", label: "Access Point", icon: AccessPointIcon, defaultColor: "#8b5cf6" },
  { id: "patch_panel", type: "patch_panel", category: "network", label: "Patch Panel", icon: PatchPanelIcon, defaultColor: "#6b7280" },
  // Security
  { id: "cctv", type: "cctv", category: "security", label: "CCTV", icon: CCTVIcon, defaultColor: "#dc2626" },
  { id: "ptz", type: "ptz", category: "security", label: "PTZ Camera", icon: PTZIcon, defaultColor: "#dc2626" },
  { id: "dome", type: "dome", category: "security", label: "Dome Camera", icon: DomeIcon, defaultColor: "#dc2626" },
  { id: "nvr", type: "nvr", category: "security", label: "NVR", icon: NVRIcon, defaultColor: "#1f2937" },
  { id: "access_control", type: "access_control", category: "security", label: "Access Control", icon: AccessControlIcon, defaultColor: "#22c55e" },
  // Compute
  { id: "server", type: "server", category: "compute", label: "Server", icon: ServerIcon, defaultColor: "#1f2937" },
  { id: "pc", type: "pc", category: "compute", label: "PC", icon: PCIcon, defaultColor: "#374151" },
  { id: "laptop", type: "laptop", category: "compute", label: "Laptop", icon: LaptopIcon, defaultColor: "#374151" },
  { id: "smartphone", type: "smartphone", category: "compute", label: "Smartphone", icon: SmartphoneIcon, defaultColor: "#374151" },
  // Cloud
  { id: "vps", type: "vps", category: "cloud", label: "VPS", icon: VPSIcon, defaultColor: "#6366f1" },
  { id: "cloud", type: "cloud", category: "cloud", label: "Cloud", icon: CloudIcon, defaultColor: "#0ea5e9" },
  { id: "aws", type: "aws", category: "cloud", label: "AWS", icon: AWSIcon, defaultColor: "#f59e0b" },
  { id: "azure", type: "azure", category: "cloud", label: "Azure", icon: AzureIcon, defaultColor: "#0078d4" },
  { id: "gcp", type: "gcp", category: "cloud", label: "GCP", icon: GCPIcon, defaultColor: "#ea4335" },
  // Brand
  { id: "proxmox", type: "proxmox", category: "brand", label: "Proxmox", icon: ProxmoxLogo, defaultColor: "#e57000" },
  { id: "docker", type: "docker", category: "brand", label: "Docker", icon: DockerLogo, defaultColor: "#2496ed" },
  { id: "cloudflare", type: "cloudflare", category: "brand", label: "Cloudflare", icon: CloudflareLogo, defaultColor: "#f38020" },
  { id: "cisco", type: "cisco", category: "brand", label: "Cisco", icon: CiscoLogo, defaultColor: "#1ba0d7" },
  { id: "mikrotik", type: "mikrotik", category: "brand", label: "MikroTik", icon: MikroTikLogo, defaultColor: "#293239" },
  { id: "unifi", type: "unifi", category: "brand", label: "UniFi", icon: UnifiLogo, defaultColor: "#0559c9" },
  { id: "hikvision", type: "hikvision", category: "brand", label: "Hikvision", icon: HikvisionLogo, defaultColor: "#cc0000" },
  { id: "dahua", type: "dahua", category: "brand", label: "Dahua", icon: DahuaLogo, defaultColor: "#0066cc" },
  // Infrastructure
  { id: "rack", type: "rack", category: "infrastructure", label: "Server Rack", icon: RackIcon, defaultColor: "#1f2937" },
  { id: "ups", type: "ups", category: "infrastructure", label: "UPS", icon: UPSIcon, defaultColor: "#22c55e" },
 ] as const;

export const CONNECTION_TYPES = [
  { id: "ethernet", label: "Ethernet (UTP)", color: "#3b82f6", defaultStyle: "solid" as const },
  { id: "fiber", label: "Fiber Optic", color: "#f97316", defaultStyle: "solid" as const },
  { id: "power", label: "Power Cable", color: "#dc2626", defaultStyle: "solid" as const },
  { id: "wifi", label: "Wi-Fi", color: "#8b5cf6", defaultStyle: "dashed" as const },
  { id: "vpn", label: "VPN Tunnel", color: "#22c55e", defaultStyle: "dashed" as const },
  { id: "api", label: "API Connection", color: "#f59e0b", defaultStyle: "dotted" as const },
  { id: "serial", label: "Serial", color: "#6b7280", defaultStyle: "solid" as const },
  { id: "custom", label: "Custom", color: "#9ca3af", defaultStyle: "solid" as const },
 ] as const;

