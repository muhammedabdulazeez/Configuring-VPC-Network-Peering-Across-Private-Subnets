import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  CheckCircle2,
  Play,
  RotateCcw,
  ShieldAlert,
  Terminal,
  Trash2,
  XCircle,
} from 'lucide-react';
import { BASE_ROUTES, PEERING_ROUTES, VM_INSTANCES, type RouteEntry } from '../data/labData';
import { cidrsOverlap, isRfc1918, parseCidr } from '../utils/cidr';

type SourceVmId = 'mynet-us-vm' | 'privatenet-us-vm';
type PingTargetType = 'peer-internal' | 'peer-external' | 'peer-dns' | 'managementnet-internal';

interface PingLogLine {
  id: string;
  text: string;
  tone?: 'normal' | 'success' | 'error' | 'muted' | 'prompt';
}

type PacketAnimationMode =
  | 'idle'
  | 'private-success'
  | 'external-success'
  | 'private-blocked'
  | 'dns-fail';

export const VpcPeeringSandbox: React.FC = () => {
  const [peering12, setPeering12] = useState<boolean>(true);
  const [peering21, setPeering21] = useState<boolean>(true);

  const [sourceVm, setSourceVm] = useState<SourceVmId>('mynet-us-vm');
  const [targetType, setTargetType] = useState<PingTargetType>('peer-internal');
  const [isRunningPing, setIsRunningPing] = useState<boolean>(false);
  const [packetMode, setPacketMode] = useState<PacketAnimationMode>('idle');
  const [routeViewNetwork, setRouteViewNetwork] = useState<'mynetwork' | 'privatenet'>('mynetwork');
  const [activeDeckTab, setActiveDeckTab] = useState<'terminal' | 'cidr'>('terminal');

  // CIDR Overlap Validator state
  const [cidrA, setCidrA] = useState<string>('10.128.0.0/9');
  const [cidrB, setCidrB] = useState<string>('172.16.0.0/24');

  const [terminalLines, setTerminalLines] = useState<PingLogLine[]>([
    {
      id: 'init-1',
      text: 'student_02@mynet-us-vm:~$ # Select peering state & target, then click Run Ping',
      tone: 'muted',
    },
  ]);

  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const isPeeringActive = peering12 && peering21;
  const isHalfConfigured = (peering12 && !peering21) || (!peering12 && peering21);

  const peeringStateLabel = isPeeringActive
    ? 'Active'
    : isHalfConfigured
      ? 'Inactive (One-Sided)'
      : 'Not Peered';

  const visibleRoutes: RouteEntry[] = useMemo(() => {
    const base = BASE_ROUTES.filter((r) => r.network === routeViewNetwork);
    if (!isPeeringActive) return base;
    const peered = PEERING_ROUTES.filter((r) => r.network === routeViewNetwork);
    return [...base, ...peered];
  }, [isPeeringActive, routeViewNetwork]);

  const routeCountDisplay = useMemo(() => {
    if (routeViewNetwork === 'mynetwork') {
      return isPeeringActive ? '27 total (25 base + 2 peering)' : '25 total (0 peering)';
    }
    return isPeeringActive ? '5 total (3 base + 2 peering)' : '3 total (0 peering)';
  }, [isPeeringActive, routeViewNetwork]);

  const parsedA = useMemo(() => parseCidr(cidrA), [cidrA]);
  const parsedB = useMemo(() => parseCidr(cidrB), [cidrB]);
  const hasOverlap = useMemo(() => cidrsOverlap(parsedA, parsedB), [parsedA, parsedB]);

  const resolvePingSpec = () => {
    const peerVm =
      sourceVm === 'mynet-us-vm'
        ? VM_INSTANCES.find((v) => v.id === 'privatenet-us-vm')!
        : VM_INSTANCES.find((v) => v.id === 'mynet-us-vm')!;
    const mgmtVm = VM_INSTANCES.find((v) => v.id === 'managementnet-us-vm')!;

    if (targetType === 'peer-internal') {
      return {
        command: `ping -c 3 ${peerVm.internalIp}`,
        ip: peerVm.internalIp,
        succeeds: isPeeringActive,
        mode: isPeeringActive ? ('private-success' as const) : ('private-blocked' as const),
        rtts: sourceVm === 'mynet-us-vm' ? ['1.35', '0.296', '0.288'] : ['1.75', '0.280', '0.351'],
        stats:
          sourceVm === 'mynet-us-vm'
            ? 'rtt min/avg/max/mdev = 0.288/0.644/1.349/0.498 ms'
            : 'rtt min/avg/max/mdev = 0.280/0.794/1.753/0.678 ms',
      };
    }

    if (targetType === 'peer-external') {
      return {
        command: `ping -c 3 ${peerVm.externalIp}`,
        ip: peerVm.externalIp,
        succeeds: true,
        mode: 'external-success' as const,
        rtts: ['1.37', '0.605', '0.745'],
        stats: 'rtt min/avg/max/mdev = 0.605/0.907/1.373/0.333 ms',
      };
    }

    if (targetType === 'peer-dns') {
      return {
        command: `ping -c 3 ${peerVm.name}`,
        ip: peerVm.name,
        succeeds: false,
        mode: 'dns-fail' as const,
        rtts: [],
        stats: '',
      };
    }

    return {
      command: `ping -c 3 ${mgmtVm.internalIp}`,
      ip: mgmtVm.internalIp,
      succeeds: false,
      mode: 'private-blocked' as const,
      rtts: [],
      stats: '',
    };
  };

  const runPingSimulation = () => {
    clearTimers();
    const spec = resolvePingSpec();
    const promptPrefix = `student_02@${sourceVm}:~$`;
    const runId = Date.now();

    setIsRunningPing(true);
    setPacketMode(spec.mode);

    setTerminalLines([
      { id: `${runId}-cmd`, text: `${promptPrefix} ${spec.command}`, tone: 'prompt' },
    ]);

    if (spec.mode === 'dns-fail') {
      const t1 = window.setTimeout(() => {
        setTerminalLines((prev) => [
          ...prev,
          {
            id: `${runId}-dns`,
            text: `ping: ${spec.ip}: Name or service not known`,
            tone: 'error',
          },
          {
            id: `${runId}-note`,
            text: '# Compute Engine internal DNS names do not cross VPC peering boundaries.',
            tone: 'muted',
          },
        ]);
        setIsRunningPing(false);
      }, 450);
      timersRef.current.push(t1);
      return;
    }

    setTerminalLines((prev) => [
      ...prev,
      {
        id: `${runId}-hdr`,
        text: `PING ${spec.ip} (${spec.ip}) 56(84) bytes of data.`,
        tone: 'normal',
      },
    ]);

    if (spec.succeeds) {
      spec.rtts.forEach((rtt, idx) => {
        const t = window.setTimeout(() => {
          setTerminalLines((prev) => [
            ...prev,
            {
              id: `${runId}-seq-${idx}`,
              text: `64 bytes from ${spec.ip}: icmp_seq=${idx + 1} ttl=64 time=${rtt} ms`,
              tone: 'success',
            },
          ]);
        }, 320 * (idx + 1));
        timersRef.current.push(t);
      });

      const tEnd = window.setTimeout(() => {
        setTerminalLines((prev) => [
          ...prev,
          { id: `${runId}-sp`, text: '', tone: 'normal' },
          { id: `${runId}-st1`, text: `--- ${spec.ip} ping statistics ---`, tone: 'normal' },
          {
            id: `${runId}-st2`,
            text: '3 packets transmitted, 3 received, 0% packet loss, time 2006ms',
            tone: 'success',
          },
          { id: `${runId}-st3`, text: spec.stats, tone: 'normal' },
        ]);
        setIsRunningPing(false);
      }, 1150);
      timersRef.current.push(tEnd);
    } else {
      const tEnd = window.setTimeout(() => {
        setTerminalLines((prev) => [
          ...prev,
          { id: `${runId}-sp`, text: '', tone: 'normal' },
          { id: `${runId}-st1`, text: `--- ${spec.ip} ping statistics ---`, tone: 'normal' },
          {
            id: `${runId}-st2`,
            text: '3 packets transmitted, 0 received, 100% packet loss, time 2055ms',
            tone: 'error',
          },
          {
            id: `${runId}-note`,
            text:
              targetType === 'managementnet-internal'
                ? '# managementnet is an unpeered VPC (peering is non-transitive).'
                : '# Peering is not Active; no route exists for destination RFC 1918 subnet.',
            tone: 'muted',
          },
        ]);
        setIsRunningPing(false);
      }, 950);
      timersRef.current.push(tEnd);
    }
  };

  const applyPreset = (preset: 'non-peered' | 'one-sided' | 'active' | 'deleted') => {
    clearTimers();
    setIsRunningPing(false);
    setPacketMode('idle');
    if (preset === 'non-peered') {
      setPeering12(false);
      setPeering21(false);
    } else if (preset === 'one-sided') {
      setPeering12(true);
      setPeering21(false);
    } else if (preset === 'active') {
      setPeering12(true);
      setPeering21(true);
    } else {
      setPeering12(false);
      setPeering21(true);
    }
  };

  return (
    <section id="sandbox" className="py-16 lg:py-24 border-t border-slate-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-medium tracking-wide text-blue-600 mb-2">
              Interactive Network Sandbox
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              Live VPC Peering &amp; Route Simulator
            </h2>
            <p className="mt-3 text-base text-slate-600 max-w-2xl">
              Toggle the two peering connections independently to observe GCP’s handshake state,
              automatic route propagation, and packet paths across RFC 1918 and public gateways.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => applyPreset('non-peered')}
              className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                !peering12 && !peering21
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              1. Non-Peered
            </button>
            <button
              type="button"
              onClick={() => applyPreset('one-sided')}
              className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                peering12 && !peering21
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              2a. peering-1-2 Only
            </button>
            <button
              type="button"
              onClick={() => applyPreset('active')}
              className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                isPeeringActive
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              2b. Both Active
            </button>
            <button
              type="button"
              onClick={() => applyPreset('deleted')}
              className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                !peering12 && peering21
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              4. Delete peering-1-2
            </button>
          </div>
        </div>

        {/* Two-Zone Sandbox Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Stage (7 cols): Interactive Topology + Route Table */}
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-xl bg-slate-950 text-slate-100 border border-slate-800 p-5 sm:p-6">
              {/* Stage Header */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <div>
                  <span className="text-xs text-slate-400">
                    Project: qwiklabs-gcp-02-171a3209e115 · Region: us-east1
                  </span>
                  <h3 className="text-base font-semibold text-white mt-0.5">
                    Topology &amp; Packet Path Visualizer
                  </h3>
                </div>
                <div className="flex items-center gap-2 text-xs font-medium">
                  {isPeeringActive ? (
                    <span className="inline-flex items-center gap-1.5 text-emerald-400">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>Peering: {peeringStateLabel}</span>
                    </span>
                  ) : isHalfConfigured ? (
                    <span className="inline-flex items-center gap-1.5 text-amber-400">
                      <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                      <span>Peering: {peeringStateLabel}</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-rose-400">
                      <XCircle className="w-4 h-4" aria-hidden="true" />
                      <span>Peering: {peeringStateLabel}</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Interactive SVG Topology Diagram */}
              <div className="mt-5">
                <svg
                  viewBox="0 0 720 340"
                  className="w-full h-auto select-none"
                  role="img"
                  aria-label="Interactive Google Cloud VPC Network Peering Topology"
                >
                  <defs>
                    <marker
                      id="arrow-blue"
                      viewBox="0 0 10 10"
                      refX="8"
                      refY="5"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#38BDF8" />
                    </marker>
                    <marker
                      id="arrow-green"
                      viewBox="0 0 10 10"
                      refX="8"
                      refY="5"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#34D399" />
                    </marker>
                  </defs>

                  {/* Internet Gateway Bar */}
                  <rect
                    x="220"
                    y="14"
                    width="280"
                    height="40"
                    rx="8"
                    fill="#1E293B"
                    stroke={packetMode === 'external-success' ? '#38BDF8' : '#334155'}
                    strokeWidth={packetMode === 'external-success' ? '2' : '1'}
                  />
                  <text
                    x="360"
                    y="38"
                    textAnchor="middle"
                    fill="#E2E8F0"
                    fontSize="12"
                    fontWeight="600"
                  >
                    Default Internet Gateway (Public IP Path)
                  </text>

                  {/* External path arcs */}
                  <path
                    d="M 140 100 L 140 34 L 220 34"
                    fill="none"
                    stroke={packetMode === 'external-success' ? '#38BDF8' : '#334155'}
                    strokeWidth={packetMode === 'external-success' ? '2.5' : '1.25'}
                    strokeDasharray={packetMode === 'external-success' ? '6 4' : '4 4'}
                  />
                  <path
                    d="M 500 34 L 580 34 L 580 100"
                    fill="none"
                    stroke={packetMode === 'external-success' ? '#38BDF8' : '#334155'}
                    strokeWidth={packetMode === 'external-success' ? '2.5' : '1.25'}
                    strokeDasharray={packetMode === 'external-success' ? '6 4' : '4 4'}
                  />

                  {/* Left VPC: mynetwork */}
                  <rect
                    x="20"
                    y="100"
                    width="245"
                    height="155"
                    rx="10"
                    fill="#0F172A"
                    stroke="#3B82F6"
                    strokeWidth="1.5"
                  />
                  <text x="36" y="124" fill="#93C5FD" fontSize="13" fontWeight="700">
                    VPC: mynetwork
                  </text>
                  <text x="36" y="141" fill="#94A3B8" fontSize="11" fontFamily="IBM Plex Mono">
                    Auto · 10.128.0.0/9
                  </text>

                  {/* mynet-us-vm box */}
                  <rect
                    x="36"
                    y="156"
                    width="213"
                    height="44"
                    rx="6"
                    fill={sourceVm === 'mynet-us-vm' ? '#1E3A8A' : '#1E293B'}
                    stroke={sourceVm === 'mynet-us-vm' ? '#60A5FA' : '#334155'}
                    strokeWidth="1.25"
                  />
                  <text x="48" y="175" fill="#F8FAFC" fontSize="12" fontWeight="600">
                    mynet-us-vm (us-east1-c)
                  </text>
                  <text x="48" y="191" fill="#CBD5E1" fontSize="10.5" fontFamily="IBM Plex Mono">
                    Int: 10.142.0.2 · Ext: 34.73.161.37
                  </text>

                  {/* mynet-notus-vm box */}
                  <rect
                    x="36"
                    y="208"
                    width="213"
                    height="36"
                    rx="6"
                    fill="#1E293B"
                    stroke="#334155"
                    strokeWidth="1"
                  />
                  <text x="48" y="224" fill="#CBD5E1" fontSize="11" fontWeight="500">
                    mynet-notus-vm (europe-west4-a)
                  </text>
                  <text x="48" y="237" fill="#94A3B8" fontSize="10" fontFamily="IBM Plex Mono">
                    10.164.0.2
                  </text>

                  {/* Right VPC: privatenet */}
                  <rect
                    x="455"
                    y="100"
                    width="245"
                    height="155"
                    rx="10"
                    fill="#0F172A"
                    stroke="#10B981"
                    strokeWidth="1.5"
                  />
                  <text x="471" y="124" fill="#6EE7B7" fontSize="13" fontWeight="700">
                    VPC: privatenet
                  </text>
                  <text x="471" y="141" fill="#94A3B8" fontSize="11" fontFamily="IBM Plex Mono">
                    Custom · 172.16.0.0/24 &amp; .20.0.0/24
                  </text>

                  {/* privatenet-us-vm box */}
                  <rect
                    x="471"
                    y="156"
                    width="213"
                    height="44"
                    rx="6"
                    fill={sourceVm === 'privatenet-us-vm' ? '#064E3B' : '#1E293B'}
                    stroke={sourceVm === 'privatenet-us-vm' ? '#34D399' : '#334155'}
                    strokeWidth="1.25"
                  />
                  <text x="483" y="175" fill="#F8FAFC" fontSize="12" fontWeight="600">
                    privatenet-us-vm (us-east1-c)
                  </text>
                  <text x="483" y="191" fill="#CBD5E1" fontSize="10.5" fontFamily="IBM Plex Mono">
                    Int: 172.16.0.2 · Ext: 34.73.154.96
                  </text>

                  <rect
                    x="471"
                    y="208"
                    width="213"
                    height="36"
                    rx="6"
                    fill="#1E293B"
                    stroke="#334155"
                    strokeWidth="1"
                  />
                  <text x="483" y="224" fill="#CBD5E1" fontSize="11" fontWeight="500">
                    privatesubnet-eu (europe-west1)
                  </text>
                  <text x="483" y="237" fill="#94A3B8" fontSize="10" fontFamily="IBM Plex Mono">
                    172.20.0.0/24
                  </text>

                  {/* Peering Link 1-2 (top line between VPCs) */}
                  <line
                    x1="265"
                    y1="154"
                    x2="455"
                    y2="154"
                    stroke={
                      peering12
                        ? isPeeringActive
                          ? '#10B981'
                          : '#F59E0B'
                        : '#475569'
                    }
                    strokeWidth={peering12 ? '2.5' : '1.5'}
                    strokeDasharray={isPeeringActive ? undefined : '5 5'}
                  />
                  <rect
                    x="306"
                    y="133"
                    width="108"
                    height="20"
                    rx="4"
                    fill="#1E293B"
                    stroke={peering12 ? (isPeeringActive ? '#10B981' : '#F59E0B') : '#334155'}
                  />
                  <text
                    x="360"
                    y="147"
                    textAnchor="middle"
                    fill="#F8FAFC"
                    fontSize="10"
                    fontFamily="IBM Plex Mono"
                  >
                    peering-1-2 →
                  </text>

                  {/* Peering Link 2-1 (bottom line between VPCs) */}
                  <line
                    x1="455"
                    y1="202"
                    x2="265"
                    y2="202"
                    stroke={
                      peering21
                        ? isPeeringActive
                          ? '#10B981'
                          : '#F59E0B'
                        : '#475569'
                    }
                    strokeWidth={peering21 ? '2.5' : '1.5'}
                    strokeDasharray={isPeeringActive ? undefined : '5 5'}
                  />
                  <rect
                    x="306"
                    y="192"
                    width="108"
                    height="20"
                    rx="4"
                    fill="#1E293B"
                    stroke={peering21 ? (isPeeringActive ? '#10B981' : '#F59E0B') : '#334155'}
                  />
                  <text
                    x="360"
                    y="206"
                    textAnchor="middle"
                    fill="#F8FAFC"
                    fontSize="10"
                    fontFamily="IBM Plex Mono"
                  >
                    ← peering-2-1
                  </text>

                  {/* Packet Flow Status Badge inside SVG */}
                  <rect
                    x="280"
                    y="162"
                    width="160"
                    height="24"
                    rx="5"
                    fill={
                      packetMode === 'private-success'
                        ? '#065F46'
                        : packetMode === 'private-blocked' || packetMode === 'dns-fail'
                          ? '#7F1D1D'
                          : packetMode === 'external-success'
                            ? '#0C4A6E'
                            : '#0F172A'
                    }
                    stroke={
                      packetMode === 'private-success'
                        ? '#34D399'
                        : packetMode === 'private-blocked' || packetMode === 'dns-fail'
                          ? '#F87171'
                          : packetMode === 'external-success'
                            ? '#38BDF8'
                            : '#334155'
                    }
                  />
                  <text
                    x="360"
                    y="178"
                    textAnchor="middle"
                    fill="#F8FAFC"
                    fontSize="10.5"
                    fontWeight="600"
                  >
                    {packetMode === 'private-success'
                      ? '✓ RFC 1918 Private Tunnel'
                      : packetMode === 'external-success'
                        ? '↗ Routed via Internet GW'
                        : packetMode === 'private-blocked'
                          ? '✗ Dropped (No Route)'
                          : packetMode === 'dns-fail'
                            ? '✗ DNS Isolated Across VPCs'
                            : isPeeringActive
                              ? 'RFC 1918 Peering Ready'
                              : 'RFC 1918 Blocked'}
                  </text>

                  {/* Isolated managementnet VPC */}
                  <rect
                    x="210"
                    y="276"
                    width="300"
                    height="52"
                    rx="8"
                    fill="#0F172A"
                    stroke={
                      targetType === 'managementnet-internal' && packetMode === 'private-blocked'
                        ? '#F87171'
                        : '#334155'
                    }
                    strokeDasharray="4 4"
                  />
                  <text x="226" y="297" fill="#94A3B8" fontSize="11" fontWeight="600">
                    VPC: managementnet (Unpeered · Non-Transitive)
                  </text>
                  <text x="226" y="315" fill="#CBD5E1" fontSize="10.5" fontFamily="IBM Plex Mono">
                    managementnet-us-vm · 10.130.0.2 · 136.108.57.239
                  </text>
                </svg>
              </div>
            </div>

            {/* Live Effective Routes Table */}
            <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 bg-slate-50">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Effective Routes Table
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                    Region: us-east1 · {routeCountDisplay}
                  </p>
                </div>

                <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setRouteViewNetwork('mynetwork')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      routeViewNetwork === 'mynetwork'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    mynetwork
                  </button>
                  <button
                    type="button"
                    onClick={() => setRouteViewNetwork('privatenet')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      routeViewNetwork === 'privatenet'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    privatenet
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-medium text-slate-500 bg-white">
                      <th className="py-2.5 px-4">Route Name</th>
                      <th className="py-2.5 px-4">Type</th>
                      <th className="py-2.5 px-4">Destination</th>
                      <th className="py-2.5 px-4 text-right">Priority</th>
                      <th className="py-2.5 px-4">Next Hop</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {visibleRoutes.map((route) => (
                      <tr
                        key={route.name}
                        className={route.isPeering ? 'bg-emerald-50/70' : 'bg-white'}
                      >
                        <td className="py-2.5 px-4 font-mono text-slate-800 whitespace-nowrap">
                          {route.name}
                        </td>
                        <td className="py-2.5 px-4 whitespace-nowrap">
                          {route.isPeering ? (
                            <span className="font-medium text-emerald-700">{route.type}</span>
                          ) : (
                            <span className="text-slate-600">{route.type}</span>
                          )}
                        </td>
                        <td className="py-2.5 px-4 font-mono tabular-nums text-slate-900 whitespace-nowrap">
                          {route.destination}
                        </td>
                        <td className="py-2.5 px-4 font-mono tabular-nums text-right text-slate-600">
                          {route.priority}
                        </td>
                        <td className="py-2.5 px-4 text-slate-700 whitespace-nowrap">
                          {route.nextHop}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right Control & Concept Deck (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Peering Controls */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 sm:p-6">
              <div className="flex items-center justify-between gap-4 mb-4">
                <h3 className="text-base font-semibold text-slate-900">
                  Peering Connections
                </h3>
                <span className="text-xs font-medium text-slate-500">
                  Independent Two-Sided Setup
                </span>
              </div>

              <div className="space-y-3">
                {/* peering-1-2 */}
                <div className="flex items-center justify-between gap-4 p-4 rounded-lg bg-white border border-slate-200">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-semibold text-slate-900">
                        peering-1-2
                      </span>
                      <span className="text-xs text-slate-500">·</span>
                      <span
                        className={`text-xs font-medium ${
                          !peering12
                            ? 'text-slate-500'
                            : isPeeringActive
                              ? 'text-emerald-700'
                              : 'text-amber-700'
                        }`}
                      >
                        {!peering12 ? 'Not Created' : isPeeringActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 font-mono">
                      mynetwork → privatenet
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPacketMode('idle');
                      setPeering12((prev) => !prev);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      peering12
                        ? 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    {peering12 ? (
                      <>
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Delete</span>
                      </>
                    ) : (
                      <span>Create</span>
                    )}
                  </button>
                </div>

                {/* peering-2-1 */}
                <div className="flex items-center justify-between gap-4 p-4 rounded-lg bg-white border border-slate-200">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-semibold text-slate-900">
                        peering-2-1
                      </span>
                      <span className="text-xs text-slate-500">·</span>
                      <span
                        className={`text-xs font-medium ${
                          !peering21
                            ? 'text-slate-500'
                            : isPeeringActive
                              ? 'text-emerald-700'
                              : 'text-amber-700'
                        }`}
                      >
                        {!peering21 ? 'Not Created' : isPeeringActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 font-mono">
                      privatenet → mynetwork
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPacketMode('idle');
                      setPeering21((prev) => !prev);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      peering21
                        ? 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    {peering21 ? (
                      <>
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Delete</span>
                      </>
                    ) : (
                      <span>Create</span>
                    )}
                  </button>
                </div>
              </div>

              <p className="mt-4 text-xs text-slate-600 leading-relaxed">
                {isPeeringActive
                  ? 'Both peering halves match. Google Cloud exchanges all subnet routes automatically and keeps traffic inside private RFC 1918 space.'
                  : isHalfConfigured
                    ? 'Only one side exists, so GCP keeps the peering Inactive. Deleting one side also drops the remaining side to Inactive immediately.'
                    : 'No peering links exist. VMs in mynetwork and privatenet can only reach each other over public External IPs.'}
              </p>
            </div>

            {/* Deck Tabs: SSH Simulator vs CIDR Validator */}
            <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 bg-slate-50">
                <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setActiveDeckTab('terminal')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      activeDeckTab === 'terminal'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    SSH Ping Simulator
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveDeckTab('cidr')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      activeDeckTab === 'cidr'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    CIDR Overlap Validator
                  </button>
                </div>
              </div>

              {activeDeckTab === 'terminal' ? (
                <div className="p-5 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="source-vm-select"
                        className="block text-xs font-medium text-slate-700 mb-1.5"
                      >
                        Source SSH Instance
                      </label>
                      <select
                        id="source-vm-select"
                        value={sourceVm}
                        onChange={(e) => setSourceVm(e.target.value as SourceVmId)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                      >
                        <option value="mynet-us-vm">mynet-us-vm (10.142.0.2)</option>
                        <option value="privatenet-us-vm">privatenet-us-vm (172.16.0.2)</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="target-type-select"
                        className="block text-xs font-medium text-slate-700 mb-1.5"
                      >
                        Destination Target
                      </label>
                      <select
                        id="target-type-select"
                        value={targetType}
                        onChange={(e) => setTargetType(e.target.value as PingTargetType)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                      >
                        <option value="peer-internal">
                          Peer Internal IP ({sourceVm === 'mynet-us-vm' ? '172.16.0.2' : '10.142.0.2'})
                        </option>
                        <option value="peer-external">
                          Peer External IP ({sourceVm === 'mynet-us-vm' ? '34.73.154.96' : '34.73.161.37'})
                        </option>
                        <option value="peer-dns">
                          Peer Compute DNS ({sourceVm === 'mynet-us-vm' ? 'privatenet-us-vm' : 'mynet-us-vm'})
                        </option>
                        <option value="managementnet-internal">
                          managementnet IP (10.130.0.2)
                        </option>
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={runPingSimulation}
                      disabled={isRunningPing}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isRunningPing ? 'Transmitting...' : 'Run Ping Test'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        clearTimers();
                        setIsRunningPing(false);
                        setPacketMode('idle');
                        setTerminalLines([
                          {
                            id: 'reset',
                            text: `student_02@${sourceVm}:~$ # Terminal cleared`,
                            tone: 'muted',
                          },
                        ]);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Clear</span>
                    </button>
                  </div>

                  {/* Authentic Dark Terminal Output */}
                  <div className="rounded-lg bg-slate-950 border border-slate-800 p-4 font-mono text-xs leading-relaxed min-h-[190px] overflow-x-auto">
                    <div className="flex items-center gap-2 text-slate-400 pb-2 mb-2 border-b border-slate-800">
                      <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>SSH-in-browser · {sourceVm}</span>
                    </div>
                    <div className="space-y-1">
                      {terminalLines.map((line) => (
                        <div
                          key={line.id}
                          className={
                            line.tone === 'prompt'
                              ? 'text-emerald-400 font-medium'
                              : line.tone === 'success'
                                ? 'text-slate-100'
                                : line.tone === 'error'
                                  ? 'text-rose-400'
                                  : line.tone === 'muted'
                                    ? 'text-slate-400'
                                    : 'text-slate-300'
                          }
                        >
                          {line.text || '\u00A0'}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-5 space-y-4">
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Google Cloud rejects VPC peering if any subnet CIDR range in Network A overlaps
                    with Network B. Test custom IPv4 CIDRs below:
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="cidr-a"
                        className="block text-xs font-medium text-slate-700 mb-1"
                      >
                        VPC A Subnet CIDR
                      </label>
                      <input
                        id="cidr-a"
                        type="text"
                        value={cidrA}
                        onChange={(e) => setCidrA(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                      <p className="mt-1 text-[11px] font-mono text-slate-500">
                        {parsedA.valid
                          ? `${parsedA.networkStr} – ${parsedA.broadcastStr} (${parsedA.totalAddresses.toLocaleString()} IPs)`
                          : parsedA.error}
                      </p>
                    </div>

                    <div>
                      <label
                        htmlFor="cidr-b"
                        className="block text-xs font-medium text-slate-700 mb-1"
                      >
                        VPC B Subnet CIDR
                      </label>
                      <input
                        id="cidr-b"
                        type="text"
                        value={cidrB}
                        onChange={(e) => setCidrB(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                      <p className="mt-1 text-[11px] font-mono text-slate-500">
                        {parsedB.valid
                          ? `${parsedB.networkStr} – ${parsedB.broadcastStr} (${parsedB.totalAddresses.toLocaleString()} IPs)`
                          : parsedB.error}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setCidrA('10.128.0.0/9');
                        setCidrB('172.16.0.0/24');
                      }}
                      className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                    >
                      Lab Pair (Valid)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCidrA('10.128.0.0/9');
                        setCidrB('10.142.0.0/20');
                      }}
                      className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                    >
                      Test Overlap Conflict
                    </button>
                  </div>

                  {parsedA.valid && parsedB.valid && (
                    <div
                      className={`p-3.5 rounded-lg border text-xs ${
                        hasOverlap
                          ? 'bg-rose-50 border-rose-200 text-rose-900'
                          : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 font-semibold">
                        {hasOverlap ? (
                          <>
                            <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
                            <span>CIDR Overlap Detected — Peering Blocked</span>
                          </>
                        ) : (
                          <>
                            <ArrowLeftRight className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                            <span>Disjoint Address Space — Peering Allowed</span>
                          </>
                        )}
                      </div>
                      <p className="mt-1.5 text-slate-700">
                        {hasOverlap
                          ? `${parsedA.raw} intersects with ${parsedB.raw}. Google Cloud will reject the peering handshake.`
                          : `${parsedA.raw} and ${parsedB.raw} have zero overlapping IPs (${
                              isRfc1918(parsedA) && isRfc1918(parsedB)
                                ? 'both within private RFC 1918 space'
                                : 'valid non-overlapping IPv4 ranges'
                            }).`}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
