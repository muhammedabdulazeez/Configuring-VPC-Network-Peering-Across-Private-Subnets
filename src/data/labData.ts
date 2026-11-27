export interface VmInstance {
  id: string;
  name: string;
  zone: string;
  region: string;
  network: 'mynetwork' | 'privatenet' | 'managementnet';
  subnetCidr: string;
  internalIp: string;
  externalIp: string;
  role: string;
}

export interface RouteEntry {
  name: string;
  type: 'Static' | 'Subnet' | 'Peering subnet';
  ipVersion: 'IPv4';
  destination: string;
  priority: number;
  nextHop: string;
  network: 'mynetwork' | 'privatenet';
  isPeering?: boolean;
}

export interface EvidenceShot {
  id: string;
  src: string;
  title: string;
  timestamp: string;
  caption: string;
}

export interface LabProjectPhase {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  summary: string;
  outcome: string;
  keyTakeaways: string[];
  gcloudCommands: string[];
  evidence: EvidenceShot[];
}

export const LAB_PROJECT_ID = 'qwiklabs-gcp-02-171a3209e115';

export const VM_INSTANCES: VmInstance[] = [
  {
    id: 'mynet-us-vm',
    name: 'mynet-us-vm',
    zone: 'us-east1-c',
    region: 'us-east1',
    network: 'mynetwork',
    subnetCidr: '10.142.0.0/20',
    internalIp: '10.142.0.2',
    externalIp: '34.73.161.37',
    role: 'Primary source & verification VM in auto-mode VPC',
  },
  {
    id: 'mynet-notus-vm',
    name: 'mynet-notus-vm',
    zone: 'europe-west4-a',
    region: 'europe-west4',
    network: 'mynetwork',
    subnetCidr: '10.164.0.0/20',
    internalIp: '10.164.0.2',
    externalIp: '34.158.110.201',
    role: 'Cross-region VM proving global VPC peering reachability',
  },
  {
    id: 'privatenet-us-vm',
    name: 'privatenet-us-vm',
    zone: 'us-east1-c',
    region: 'us-east1',
    network: 'privatenet',
    subnetCidr: '172.16.0.0/24',
    internalIp: '172.16.0.2',
    externalIp: '34.73.154.96',
    role: 'Target workload in custom-mode private VPC',
  },
  {
    id: 'managementnet-us-vm',
    name: 'managementnet-us-vm',
    zone: 'us-east1-c',
    region: 'us-east1',
    network: 'managementnet',
    subnetCidr: '10.130.0.0/20',
    internalIp: '10.130.0.2',
    externalIp: '136.108.57.239',
    role: 'Isolated management VPC (never peered, non-transitive)',
  },
];

export const BASE_ROUTES: RouteEntry[] = [
  {
    name: 'default-route-b0c8997c74c1735c',
    type: 'Static',
    ipVersion: 'IPv4',
    destination: '0.0.0.0/0',
    priority: 1000,
    nextHop: 'Default internet gateway',
    network: 'mynetwork',
  },
  {
    name: 'default-route-6739ceaa7ee7bca2',
    type: 'Subnet',
    ipVersion: 'IPv4',
    destination: '10.142.0.0/20',
    priority: 0,
    nextHop: 'Network mynetwork',
    network: 'mynetwork',
  },
  {
    name: 'default-route-eb676d946de66bdc',
    type: 'Subnet',
    ipVersion: 'IPv4',
    destination: '10.164.0.0/20',
    priority: 0,
    nextHop: 'Network mynetwork',
    network: 'mynetwork',
  },
  {
    name: 'default-route-0737f5b6a36dc2b7',
    type: 'Subnet',
    ipVersion: 'IPv4',
    destination: '10.128.0.0/20',
    priority: 0,
    nextHop: 'Network mynetwork',
    network: 'mynetwork',
  },
  {
    name: 'default-route-priv-igw',
    type: 'Static',
    ipVersion: 'IPv4',
    destination: '0.0.0.0/0',
    priority: 1000,
    nextHop: 'Default internet gateway',
    network: 'privatenet',
  },
  {
    name: 'default-route-priv-us',
    type: 'Subnet',
    ipVersion: 'IPv4',
    destination: '172.16.0.0/24',
    priority: 0,
    nextHop: 'Network privatenet',
    network: 'privatenet',
  },
  {
    name: 'default-route-priv-eu',
    type: 'Subnet',
    ipVersion: 'IPv4',
    destination: '172.20.0.0/24',
    priority: 0,
    nextHop: 'Network privatenet',
    network: 'privatenet',
  },
];

export const PEERING_ROUTES: RouteEntry[] = [
  {
    name: 'peering-route-ac62e1b39e1b42f9',
    type: 'Peering subnet',
    ipVersion: 'IPv4',
    destination: '172.20.0.0/24',
    priority: 0,
    nextHop: 'Network peering peering-1-2 (network privatenet)',
    network: 'mynetwork',
    isPeering: true,
  },
  {
    name: 'peering-route-f9ea7d71dc84b1c8',
    type: 'Peering subnet',
    ipVersion: 'IPv4',
    destination: '172.16.0.0/24',
    priority: 0,
    nextHop: 'Network peering peering-1-2 (network privatenet)',
    network: 'mynetwork',
    isPeering: true,
  },
  {
    name: 'peering-route-21-us-east1',
    type: 'Peering subnet',
    ipVersion: 'IPv4',
    destination: '10.142.0.0/20',
    priority: 0,
    nextHop: 'Network peering peering-2-1 (network mynetwork)',
    network: 'privatenet',
    isPeering: true,
  },
  {
    name: 'peering-route-21-europe-w4',
    type: 'Peering subnet',
    ipVersion: 'IPv4',
    destination: '10.164.0.0/20',
    priority: 0,
    nextHop: 'Network peering peering-2-1 (network mynetwork)',
    network: 'privatenet',
    isPeering: true,
  },
];

export const LAB_PHASES: LabProjectPhase[] = [
  {
    id: 'baseline',
    number: '01',
    title: 'Explore Non-Peered VPC Connectivity',
    subtitle: 'CIDR validation, firewall audit, and baseline external vs internal reachability',
    summary:
      'Before peering two Google Cloud VPC networks, subnet CIDR ranges must be strictly non-overlapping. We verified that mynetwork (auto-mode 10.128.0.0/9) and privatenet (custom-mode 172.16.0.0/24 and 172.20.0.0/24) share no address space, inspected existing ICMP/SSH firewall rules, and confirmed that mynet-us-vm could ping privatenet-us-vm over its public IP (34.73.154.96) while private RFC 1918 traffic (172.16.0.2) dropped 100% of packets.',
    outcome: 'External IP ping: 0% packet loss (0.907 ms avg) · Internal IP ping: 100% packet loss',
    keyTakeaways: [
      'Non-overlapping CIDRs are mandatory: 10.128.0.0/9 and 172.16.0.0/24 + 172.20.0.0/24 are disjoint.',
      'Even in the exact same zone (us-east1-c), separate VPCs are isolated at L3 without peering.',
      'Public IP traffic exits through the internet gateway, adding latency and egress bandwidth cost.',
    ],
    gcloudCommands: [
      'gcloud compute networks subnets list --network=mynetwork',
      'gcloud compute routes list --filter="network:mynetwork"',
      'gcloud compute instances list --project=qwiklabs-gcp-02-171a3209e115',
      'ping -c 3 34.73.154.96   # External IP succeeds',
      'ping -c 3 172.16.0.2     # Internal IP fails (100% loss)',
    ],
    evidence: [
      {
        id: 'arch-diagram',
        src: '/assets/aistudio/Screenshot_From_2026-11-27_15-39-00_5f485c90.png',
        title: 'Lab Architecture Overview',
        timestamp: '15:39',
        caption:
          'Google Cloud Skills architecture illustrating mynetwork (10.128.0.0/20) and privatenet (172.16.0.0/24) connected via VPC Network Peering.',
      },
      {
        id: 'vm-table',
        src: '/assets/aistudio/Screenshot_From_2026-11-27_15-44-31_cc851ee6.png',
        title: 'Compute Engine VM Inventory',
        timestamp: '15:44',
        caption:
          'Four pre-provisioned VMs across managementnet (10.130.0.2), mynetwork (10.142.0.2 & 10.164.0.2), and privatenet (172.16.0.2).',
      },
      {
        id: 'baseline-ext-ping',
        src: '/assets/aistudio/Screenshot_From_2026-11-27_15-45-42_a6f8ee8a.png',
        title: 'Baseline External IP Ping (Success)',
        timestamp: '15:45',
        caption:
          'From mynet-us-vm, pinging privatenet-us-vm external IP 34.73.154.96 succeeds with 0% packet loss and 0.907 ms avg RTT.',
      },
      {
        id: 'baseline-int-ping',
        src: '/assets/aistudio/Screenshot_From_2026-11-27_15-46-18_f15f53aa.png',
        title: 'Baseline Internal IP Ping (Blocked)',
        timestamp: '15:46',
        caption:
          'Pinging 172.16.0.2 before peering results in 3 transmitted, 0 received, 100% packet loss.',
      },
    ],
  },
  {
    id: 'configure',
    number: '02',
    title: 'Configure Bidirectional VPC Peering',
    subtitle: 'Independent two-sided peering handshake between mynetwork and privatenet',
    summary:
      'VPC network peering in Google Cloud requires each network administrator to configure their half of the relationship independently. Creating peering-1-2 from mynetwork to privatenet leaves the link in an INACTIVE state until the reciprocal peering-2-1 connection is created from privatenet back to mynetwork—at which point both sides immediately transition to ACTIVE.',
    outcome: 'peering-1-2 + peering-2-1 matched · Status transitioned from Inactive to Active',
    keyTakeaways: [
      'Peering is non-transitive and decentralized: both VPCs must explicitly declare each other.',
      'A single-sided peering (peering-1-2 only) stays Inactive and exchanges zero subnet routes.',
      'Cross-project peering works identically by supplying the peer Project ID alongside Network Admin IAM.',
    ],
    gcloudCommands: [
      'gcloud compute networks peerings create peering-1-2 \\\n  --network=mynetwork \\\n  --peer-network=privatenet',
      'gcloud compute networks peerings create peering-2-1 \\\n  --network=privatenet \\\n  --peer-network=mynetwork',
      'gcloud compute networks peerings list --network=mynetwork',
    ],
    evidence: [
      {
        id: 'create-peering-1-2',
        src: '/assets/aistudio/Screenshot_From_2026-11-27_16-04-13_e91a7416.png',
        title: 'Create peering-1-2 (mynetwork → privatenet)',
        timestamp: '16:04',
        caption:
          'Configuring peering-1-2 inside the same project with IPv4 single-stack subnet route exchange.',
      },
      {
        id: 'peering-inactive',
        src: '/assets/aistudio/Screenshot_From_2026-11-27_16-04-29_5e87d226.png',
        title: 'Single-Sided Peering Remains Inactive',
        timestamp: '16:04',
        caption:
          'Immediately after creating peering-1-2, GCP marks status Inactive until the reciprocal peer is created.',
      },
      {
        id: 'create-peering-2-1',
        src: '/assets/aistudio/Screenshot_From_2026-11-27_16-05-15_5cf3a0ab.png',
        title: 'Create peering-2-1 (privatenet → mynetwork)',
        timestamp: '16:05',
        caption:
          'Completing the reciprocal side of the handshake from privatenet back to mynetwork.',
      },
      {
        id: 'peering-active',
        src: '/assets/aistudio/Screenshot_From_2026-11-27_16-05-52_87f99a48.png',
        title: 'Both Peering Connections Active',
        timestamp: '16:05',
        caption:
          'Once both configurations match, peering-1-2 and peering-2-1 transition to Active simultaneously.',
      },
    ],
  },
  {
    id: 'verify',
    number: '03',
    title: 'Verify Private RFC 1918 Communication',
    subtitle: 'Automatic peering subnet route exchange, bidirectional ICMP ping, and DNS boundaries',
    summary:
      'With peering active, Google Cloud automatically injected two Peering subnet routes into mynetwork (172.16.0.0/24 and 172.20.0.0/24, expanding the route table from 25 to 27 routes). Bidirectional ICMP pings over private RFC 1918 addresses succeeded with lower latency than public IP routing, while testing hostname resolution confirmed that Compute Engine internal DNS names do not cross VPC peering boundaries.',
    outcome: 'Routes: 25 → 27 · Private ping: 0.644 ms avg (0% loss) · Cross-VPC DNS: isolated',
    keyTakeaways: [
      'Subnet routes propagate automatically; custom static routes are NOT exported unless explicitly enabled.',
      'mynet-us-vm → 172.16.0.2 achieved 0.644 ms avg RTT (29% faster than 0.907 ms over external IP).',
      'Compute Engine internal DNS (ping mynet-us-vm) returns Name or service not known across peered VPCs—use internal IPs or Cloud DNS peering.',
    ],
    gcloudCommands: [
      'gcloud compute routes list --filter="network:mynetwork"   # 27 routes',
      'gcloud compute ssh mynet-us-vm --zone=us-east1-c --command="ping -c 3 172.16.0.2"',
      'gcloud compute ssh privatenet-us-vm --zone=us-east1-c --command="ping -c 3 10.142.0.2"',
      'ping -c 3 mynet-us-vm   # Name or service not known',
    ],
    evidence: [
      {
        id: 'peering-routes',
        src: '/assets/aistudio/Screenshot_From_2026-11-27_16-06-42_53f7c8fd.png',
        title: 'Injected Peering Subnet Routes (27 Total)',
        timestamp: '16:06',
        caption:
          'peering-route-ac62e1b39e1b42f9 (172.20.0.0/24) and peering-route-f9ea7d71dc84b1c8 (172.16.0.0/24) appear with Next hop peering-1-2.',
      },
      {
        id: 'ping-mynet-to-priv',
        src: '/assets/aistudio/Screenshot_From_2026-11-27_16-08-28_0219a72e.png',
        title: 'mynet-us-vm → 172.16.0.2 (0% Loss)',
        timestamp: '16:08',
        caption:
          'Private RFC 1918 ping from mynet-us-vm succeeds in 0.644 ms avg RTT over Google’s internal backbone.',
      },
      {
        id: 'ping-priv-to-mynet',
        src: '/assets/aistudio/Screenshot_From_2026-11-27_16-08-36_2b2e5570.png',
        title: 'privatenet-us-vm → 10.142.0.2 (0% Loss)',
        timestamp: '16:08',
        caption:
          'Return path verified from privatenet-us-vm to 10.142.0.2 with 0% packet loss and 0.794 ms avg RTT.',
      },
    ],
  },
  {
    id: 'teardown',
    number: '04',
    title: 'Delete Peering & Verify Isolation',
    subtitle: 'Single-sided termination, automatic route withdrawal, and restored network isolation',
    summary:
      'Deleting just one side of a VPC peering connection immediately terminates the entire peering link. Removing peering-1-2 flipped peering-2-1 to Inactive, purged all Peering subnet routes from the VPC route table, and instantly blocked private RFC 1918 traffic between mynet-us-vm and privatenet-us-vm.',
    outcome: 'peering-1-2 deleted → peering-2-1 Inactive · 100% private packet loss restored',
    keyTakeaways: [
      'Either network owner can unilaterally sever connectivity by deleting their side of the peering.',
      'All dynamic peering subnet routes are withdrawn immediately without manual route cleanup.',
      'Confirmed complete isolation by re-running ping -c 3 172.16.0.2 (100% packet loss).',
    ],
    gcloudCommands: [
      'gcloud compute networks peerings delete peering-1-2 --network=mynetwork',
      'gcloud compute networks peerings list --network=privatenet   # Status: INACTIVE',
      'ping -c 3 172.16.0.2   # 100% packet loss restored',
    ],
    evidence: [
      {
        id: 'confirm-delete',
        src: '/assets/aistudio/Screenshot_From_2026-11-27_16-11-47_a2eb04c7.png',
        title: 'Delete peering-1-2 Confirmation',
        timestamp: '16:11',
        caption:
          'Initiating deletion of only peering-1-2 while leaving peering-2-1 configured on privatenet.',
      },
      {
        id: 'peering-dropped-inactive',
        src: '/assets/aistudio/Screenshot_From_2026-11-27_16-12-01_5b3c8855.png',
        title: 'Reciprocal peering-2-1 Flips to Inactive',
        timestamp: '16:12',
        caption:
          'Once peering-1-2 is removed, peering-2-1 immediately transitions to Inactive with a warning state.',
      },
      {
        id: 'post-delete-ping',
        src: '/assets/aistudio/Screenshot_From_2026-11-27_16-14-09_fc523755.png',
        title: 'Post-Deletion Private Ping Blocked',
        timestamp: '16:14',
        caption:
          'Re-testing ping -c 3 172.16.0.2 from mynet-us-vm confirms 100% packet loss after route withdrawal.',
      },
    ],
  },
];

export const ARCHITECTURE_ADVANTAGES = [
  {
    title: 'Lower Network Latency',
    metric: '0.644 ms vs 0.907 ms',
    detail:
      'Traffic remains strictly inside Google Cloud’s private internal backbone rather than traversing external IP gateways.',
  },
  {
    title: 'Zero Public Exposure',
    metric: 'RFC 1918 Private Space',
    detail:
      'Service owners can remove external IP addresses entirely and restrict SSH access to Cloud IAP tunnels.',
  },
  {
    title: 'Reduced Egress Cost',
    metric: 'Internal Egress Pricing',
    detail:
      'Even within the same zone, communicating via external IPs triggers external egress charges; peering keeps traffic internal.',
  },
];
