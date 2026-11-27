import React, { useState } from 'react';
import { ArrowDownRight, ArrowRight } from 'lucide-react';
import { DeployModal } from './components/DeployModal';
import { LabWalkthrough } from './components/LabWalkthrough';
import { VpcPeeringSandbox } from './components/VpcPeeringSandbox';
import { ARCHITECTURE_ADVANTAGES, LAB_PROJECT_ID, VM_INSTANCES } from './data/labData';

export default function App() {
  const [deployOpen, setDeployOpen] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#overview"
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            VPC Peering Lab
          </a>

          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
            aria-label="Primary navigation"
          >
            <a
              href="#overview"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Overview
            </a>
            <a
              href="#sandbox"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Live Sandbox
            </a>
            <a
              href="#walkthrough"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Lab Walkthrough
            </a>
            <a
              href="#inventory"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              VM Inventory
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setDeployOpen(true)}
              className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              Deploy Guide
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Split Section */}
        <section id="overview" className="bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-xs font-medium text-slate-500 mb-4">
                  Google Cloud Networking · RFC 1918 · Security Engineering
                </p>

                <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.12]">
                  Configuring VPC Network Peering Across Private Subnets
                </h1>

                <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                  An interactive architecture breakdown and live simulator for peering{' '}
                  <span className="font-mono text-slate-900 text-sm">mynetwork</span> and{' '}
                  <span className="font-mono text-slate-900 text-sm">privatenet</span> in Google
                  Cloud—allowing workloads to communicate over private RFC 1918 space without
                  exposing services to the public internet.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-5">
                  <a
                    href="#sandbox"
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Launch Live Sandbox</span>
                    <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                  <a
                    href="#walkthrough"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Explore 4 Lab Stages</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6 flex">
                <div className="w-full rounded-xl border border-slate-200 bg-slate-950 overflow-hidden flex flex-col">
                  <div className="px-4 py-2.5 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400">
                    <span className="font-mono">Architecture Diagram · Google Cloud VPC</span>
                    <span className="font-mono tabular-nums">{LAB_PROJECT_ID}</span>
                  </div>
                  <div className="flex-1 bg-white flex items-center justify-center p-2">
                    {heroImgFailed ? (
                      <div className="w-full h-64 flex flex-col items-center justify-center text-center p-6 bg-slate-100 text-slate-700 rounded-lg">
                        <p className="text-sm font-semibold">
                          VPC Peering Topology: mynetwork ↔ privatenet
                        </p>
                        <p className="text-xs text-slate-500 mt-1 font-mono">
                          10.142.0.2 ↔ Peering Mesh ↔ 172.16.0.2
                        </p>
                      </div>
                    ) : (
                      <img
                        src="/assets/aistudio/Screenshot_From_2026-11-27_15-39-00_5f485c90.png"
                        alt="Google Cloud VPC Network Peering architecture diagram between mynetwork and privatenet"
                        referrerPolicy="no-referrer"
                        onError={() => setHeroImgFailed(true)}
                        className="w-full h-full object-cover object-center rounded-lg"
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Full-Width 4-Column Metric Strip Below Hero Split */}
            <div className="mt-12 pt-10 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-8">
              <div>
                <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900">
                  0.644 ms
                </div>
                <div className="mt-1 text-sm font-medium text-slate-700">
                  Private Peered Ping Avg
                </div>
                <div className="mt-0.5 text-xs text-slate-500">
                  29% lower latency than 0.907 ms external IP
                </div>
              </div>

              <div>
                <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900">
                  25 → 27
                </div>
                <div className="mt-1 text-sm font-medium text-slate-700">
                  Auto-Propagated Routes
                </div>
                <div className="mt-0.5 text-xs text-slate-500">
                  172.16.0.0/24 &amp; 172.20.0.0/24 injected
                </div>
              </div>

              <div>
                <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900">
                  4 VMs
                </div>
                <div className="mt-1 text-sm font-medium text-slate-700">
                  3 Isolated VPC Networks
                </div>
                <div className="mt-0.5 text-xs text-slate-500">
                  mynetwork, privatenet, and managementnet
                </div>
              </div>

              <div>
                <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900">
                  100%
                </div>
                <div className="mt-1 text-sm font-medium text-slate-700">
                  Teardown Packet Drop
                </div>
                <div className="mt-0.5 text-xs text-slate-500">
                  Deleting peering-1-2 halts peering-2-1
                </div>
              </div>
            </div>

            {/* Three Core Architectural Advantages */}
            <div className="mt-12 pt-10 border-t border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-8">
              {ARCHITECTURE_ADVANTAGES.map((adv) => (
                <div key={adv.title}>
                  <div className="text-xs font-mono font-medium text-blue-600 mb-1.5">
                    {adv.metric}
                  </div>
                  <h2 className="text-base font-semibold text-slate-900">{adv.title}</h2>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{adv.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Interactive Two-Zone Sandbox */}
        <VpcPeeringSandbox />

        {/* 4-Stage Lab Walkthrough & Screenshot Evidence */}
        <LabWalkthrough />

        {/* Lab VM & Network Inventory Reference */}
        <section id="inventory" className="py-16 lg:py-20 border-t border-slate-200 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-8">
              <p className="text-xs font-medium tracking-wide text-blue-600 mb-2">
                Environment Specification
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Compute Engine &amp; VPC Inventory
              </h2>
              <p className="mt-2 text-sm text-slate-600 max-w-2xl">
                Exact instances, zones, and RFC 1918 addresses provisioned inside project{' '}
                <span className="font-mono text-slate-900">{LAB_PROJECT_ID}</span>.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 overflow-hidden bg-white">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                      <th className="py-3 px-4">VM Instance</th>
                      <th className="py-3 px-4">Zone</th>
                      <th className="py-3 px-4">VPC Network</th>
                      <th className="py-3 px-4">Subnet CIDR</th>
                      <th className="py-3 px-4">Internal IP</th>
                      <th className="py-3 px-4">External IP</th>
                      <th className="py-3 px-4">Architectural Role</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {VM_INSTANCES.map((vm) => (
                      <tr key={vm.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 px-4 font-mono font-semibold text-slate-900 whitespace-nowrap">
                          {vm.name}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs text-slate-600 whitespace-nowrap">
                          {vm.zone}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs text-blue-700 font-medium whitespace-nowrap">
                          {vm.network}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-slate-700 whitespace-nowrap">
                          {vm.subnetCidr}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-slate-900 whitespace-nowrap">
                          {vm.internalIp}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-slate-600 whitespace-nowrap">
                          {vm.externalIp}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-600">{vm.role}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            GCP VPC Network Peering Showcase · Built with React, TypeScript &amp; Tailwind CSS
          </div>
          <div className="flex items-center gap-6">
            <a href="#sandbox" className="hover:text-slate-900 transition-colors">
              Live Sandbox
            </a>
            <a href="#walkthrough" className="hover:text-slate-900 transition-colors">
              Lab Walkthrough
            </a>
            <button
              type="button"
              onClick={() => setDeployOpen(true)}
              className="text-slate-700 font-medium hover:text-slate-900 transition-colors"
            >
              GitHub &amp; Vercel Guide
            </button>
          </div>
        </div>
      </footer>

      <DeployModal open={deployOpen} onClose={() => setDeployOpen(false)} />
    </div>
  );
}
