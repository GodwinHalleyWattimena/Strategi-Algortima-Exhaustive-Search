"use client";

import { useState } from "react";
import {
  BarChart3,
  CheckCircle2,
  XCircle,
  Scale,
  AlertTriangle,
  Clock,
  Cpu,
  Zap,
  Swords,
  ListOrdered
} from "lucide-react";
import { calculatePartition } from "./actions";

interface StepLog {
  title: string;
  description: string;
  status: string;
}

interface TreeNode {
  id: string;
  name: string;
  desc: string;
  status: string;
  children: TreeNode[];
}

interface AlgorithmResult {
  solution_found: boolean;
  set_a: number[];
  set_b: number[];
  sum_a: number;
  sum_b: number;
  time_ms: number;
  iterations: number;
  steps?: StepLog[];
  tree?: TreeNode;
}

interface PartitionData {
  optimized: AlgorithmResult;
  brute_force: AlgorithmResult;
}

interface HistoryItem {
  set: string;
  status: string;
  time: string;
}

const TreeRenderer = ({ node, isLast = true }: { node: TreeNode, isLast?: boolean }) => {
  return (
    <div className="relative pl-8 py-2">
      <div className="absolute left-0 top-6 w-8 border-t-2 border-gray-300 border-dashed"></div>

      {!isLast && <div className="absolute left-0 top-6 bottom-0 w-0 border-l-2 border-gray-300 border-dashed"></div>}

      <div className={`inline-block border p-3 rounded-lg shadow-sm font-mono text-sm max-w-sm ${node.status === 'success' ? 'bg-green-50 border-green-400' :
        node.status === 'error' ? 'bg-red-50 border-red-300' :
          'bg-white border-teal-200'
        }`}>
        <div className={`font-bold mb-1 ${node.status === 'success' ? 'text-green-700' :
          node.status === 'error' ? 'text-red-700' :
            'text-teal-800'
          }`}>{node.name}</div>
        <div className="text-xs text-gray-600 leading-tight">{node.desc}</div>
      </div>

      {node.children && node.children.length > 0 && (
        <div className="relative mt-1">
          <div className="absolute left-4 top-0 bottom-0 w-0 border-l-2 border-gray-300 border-dashed"></div>
          {node.children.map((child, i) => (
            <TreeRenderer key={child.id} node={child} isLast={i === node.children.length - 1} />
          ))}
        </div>
      )}
    </div>
  );
};

export default function Home() {
  const [inputNumbers, setInputNumbers] = useState<string>("3, 8, 4, 6, 1, 2");
  const [loading, setLoading] = useState<boolean>(false);
  const [data, setData] = useState<PartitionData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  const handleCalculate = async () => {
    const rawValues = inputNumbers
      .split(",")
      .map((num) => parseInt(num.trim()))
      .filter((num) => !isNaN(num));

    if (rawValues.length === 0) {
      alert("Harap masukkan angka yang valid dipisahkan dengan koma.");
      return;
    }

    setLoading(true);
    setError(null);
    setData(null);

    try {
      const result: PartitionData = await calculatePartition(rawValues);
      setData(result);

      const newHistory = {
        set: `[${rawValues.join(", ")}]`,
        status: result.optimized.solution_found ? "success" : "error",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setHistory(prev => [newHistory, ...prev].slice(0, 5));

    } catch (err: any) {
      console.error(err);
      setError("Gagal terhubung ke modul Python. Pastikan script berjalan dengan benar.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <header className="bg-white border-b border-gray-200 px-8 py-4 flex items-center">
        <div className="flex items-center gap-3">
          <div className="bg-teal-600 text-white w-8 h-8 rounded-md flex items-center justify-center">
            <BarChart3 size={18} />
          </div>
          <h1 className="text-xl font-bold text-teal-700">Partition Solver</h1>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-gray-200 p-6 flex flex-col gap-8 overflow-y-auto">
          <div>
            <h3 className="text-xs uppercase text-gray-400 tracking-wider font-bold mb-4 flex items-center gap-2"><Swords size={16} /> METODE ALGORITMA</h3>
            <div className="flex flex-col gap-4">
              <div className="p-4 rounded-lg bg-teal-50 border border-teal-200">
                <div className="flex items-center gap-2 text-teal-700 font-bold mb-2">
                  <Zap size={16} /> Mode Logika Algoritma
                </div>
                <ul className="text-xs text-teal-800 space-y-1 ml-6 list-disc">
                  <li>Pengecekan Parity di awal</li>
                  <li>Sorting Descending</li>
                  <li>Fiksasi elemen pertama</li>
                  <li>Pruning Rekursif</li>
                </ul>
              </div>

              <div className="p-4 rounded-lg bg-gray-50 border border-gray-200">
                <div className="flex items-center gap-2 text-gray-700 font-bold mb-2">
                  <Cpu size={16} /> Mode Brute Force
                </div>
                <p className="text-xs text-gray-600">Pencarian mendalam murni (DFS) tanpa strategi pemangkasan atau optimasi apapun. Mencoba seluruh kombinasi himpunan.</p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xs uppercase text-gray-400 tracking-wider font-bold mb-4"><Clock size={16} className="inline mr-1" /> RIWAYAT (5 Terakhir)</h3>
            <div className="flex flex-col gap-3">
              {history.length === 0 ? (
                <div className="text-sm text-gray-400 p-4 bg-gray-50 rounded border border-dashed border-gray-200 text-center">Belum ada riwayat.</div>
              ) : (
                history.map((item: HistoryItem, idx: number) => (
                  <div key={idx} className={`border rounded-lg p-3 bg-white text-sm card-shadow ${item.status === 'success' ? 'border-l-4 border-l-green-500' : 'border-l-4 border-l-red-500'}`}>
                    <div className="font-semibold mb-1 truncate text-gray-800">Set: {item.set}</div>
                    <div className="text-gray-400 text-xs flex items-center justify-between">
                      {item.status === 'success' ? (
                        <span className="text-green-600 font-medium">Bisa Dipartisi</span>
                      ) : (
                        <span className="text-red-500 font-medium">Gagal Dipartisi</span>
                      )}
                      <span>{item.time}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8 lg:px-12 overflow-y-auto">
          <div className="mb-8 flex justify-between items-end">
            <div>
              <h2 className="text-2xl font-bold mb-2 text-gray-900">Dashboard Partition Solver</h2>
              <p className="text-gray-500 font-medium text-sm lg:text-base">Menganalisa masalah partisi himpunan dan membandingkan performa pendekatan Brute-Force vs Logika Algoritma.</p>
            </div>
          </div>

          {/* Input Area */}
          <div className="bg-white border text-gray-900 border-gray-200 rounded-xl p-6 mb-6 card-shadow">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><ListOrdered className="text-gray-500" /> Input Himpunan</h3>
            <div>
              <label className="block text-xs uppercase font-bold text-gray-400 mb-2">HIMPUNAN ANGKA (PISAHKAN DENGAN KOMA)</label>
              <div className="flex gap-4">
                <input
                  type="text"
                  value={inputNumbers}
                  onChange={(e) => setInputNumbers(e.target.value)}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-lg outline-none focus:border-teal-500 transition-colors bg-white font-mono shadow-inner"
                  placeholder="Contoh: 3, 8, 4, 6, 1, 2"
                />
                <button
                  onClick={handleCalculate}
                  disabled={loading}
                  className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-3 rounded-lg font-bold flex items-center gap-2 transition-colors disabled:opacity-70 disabled:cursor-not-allowed whitespace-nowrap shadow-md"
                >
                  {loading ? (
                    <><span className="animate-spin text-xl">⚙️</span> Menganalisa...</>
                  ) : (
                    <><Zap size={20} /> Bandingkan Performa</>
                  )}
                </button>
              </div>
            </div>
            {error && <div className="mt-4 p-3 bg-red-50 border border-red-200 text-red-600 text-sm font-medium rounded animate-pulse">{error}</div>}
          </div>

          {data && (
            <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500 opacity-100">

              {/* Hasil Akhir Banner */}
              <div className={`flex justify-between items-center px-6 py-5 rounded-xl border shadow-sm ${data.optimized.solution_found ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-full ${data.optimized.solution_found ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                    {data.optimized.solution_found ? <CheckCircle2 size={32} /> : <XCircle size={32} />}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">{data.optimized.solution_found ? "Solusi Berhasil Ditemukan!" : "TIDAK ADA SOLUSI"}</h2>
                    <p className="text-sm opacity-80 mt-1">
                      {data.optimized.solution_found ? "Himpunan awal dapat dibagi menjadi 2 himpunan bagian dengan nilai sama besar." : "Mustahil membagi himpunan tersebut menjadi dua himpunan bernilai tepat sama."}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* Visualisasi Himpunan (Jika ada solusi) */}
                <div className="bg-white border text-gray-900 border-gray-200 rounded-xl p-6 card-shadow">
                  <h3 className="font-bold text-gray-800 mb-6 uppercase text-sm tracking-wider flex items-center gap-2"><Scale size={18} /> Visualisasi Komposisi Himpunan</h3>

                  {data.optimized.solution_found ? (
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                      <div className="border border-teal-100 bg-teal-50/50 p-4 rounded-xl">
                        <div className="flex justify-between items-center mb-3">
                          <span className="font-bold text-teal-700">Set A</span>
                          <span className="bg-teal-600 text-white text-sm font-bold px-3 py-1 rounded-full">Sum: {data.optimized.sum_a}</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {data.optimized.set_a.map((n, i) => <span key={`a${i}`} className="bg-teal-600 text-white w-9 h-9 rounded-lg flex items-center justify-center font-bold text-lg shadow-sm">{n}</span>)}
                        </div>
                      </div>

                      <div className="border border-emerald-100 bg-emerald-50/50 p-4 rounded-xl">
                        <div className="flex justify-between items-center mb-3">
                          <span className="font-bold text-emerald-700">Set B</span>
                          <span className="bg-emerald-600 text-white text-sm font-bold px-3 py-1 rounded-full">Sum: {data.optimized.sum_b}</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {data.optimized.set_b.map((n, i) => <span key={`b${i}`} className="bg-emerald-600 text-white w-9 h-9 rounded-lg flex items-center justify-center font-bold text-lg shadow-sm">{n}</span>)}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="h-40 flex flex-col items-center justify-center text-gray-400 gap-3 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50">
                      <AlertTriangle size={32} className="text-red-300" />
                      <p className="font-medium text-sm">Tidak ada himpunan untuk divisualisasikan.</p>
                    </div>
                  )}
                </div>

                {/* Perbandingan Metrik Performa (Bruteforce vs Optimized) */}
                <div className="bg-white border border-teal-900 rounded-xl overflow-hidden card-shadow">
                  <div className="bg-teal-900 text-white px-6 py-4 flex items-center gap-3">
                    <Swords size={20} className="text-teal-300" />
                    <h3 className="font-bold text-sm tracking-wider uppercase">PERBANDINGAN KINERJA (BENCHMARK)</h3>
                  </div>

                  <div className="p-6 text-gray-800">

                    {/* Comparison Columns */}
                    <div className="grid grid-cols-2 gap-4">
                      {/* Brute Force Column */}
                      <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                        <div className="flex items-center gap-2 text-gray-600 font-bold mb-4 border-b pb-2">
                          <Cpu size={16} /> Brute Force murni
                        </div>

                        <div className="space-y-4">
                          <div>
                            <p className="text-xs text-gray-500 mb-1 font-semibold uppercase">Total Iterasi Tree</p>
                            <p className="text-2xl font-bold font-mono text-gray-700">{data.brute_force.iterations.toLocaleString('id-ID')}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500 mb-1 font-semibold uppercase">Lama Eksekusi</p>
                            <p className="text-xl font-bold font-mono text-gray-700">{data.brute_force.time_ms} ms</p>
                          </div>
                        </div>
                      </div>

                      {/* Optimized Column */}
                      <div className="p-4 bg-teal-50/80 rounded-lg border border-teal-200 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-16 h-16 bg-teal-100 rounded-bl-full -z-10 opacity-50"></div>

                        <div className="flex items-center gap-2 text-teal-700 font-bold mb-4 border-b border-teal-200 pb-2">
                          <Zap size={16} /> Logika Algoritma
                        </div>

                        <div className="space-y-4">
                          <div>
                            <p className="text-xs text-teal-500 mb-1 font-semibold uppercase">Total Iterasi Tree</p>
                            <p className="text-2xl font-bold font-mono text-teal-700">{data.optimized.iterations.toLocaleString('id-ID')}</p>
                          </div>
                          <div>
                            <p className="text-xs text-teal-500 mb-1 font-semibold uppercase">Lama Eksekusi</p>
                            <p className="text-xl font-bold font-mono text-teal-700">{data.optimized.time_ms} ms</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Efisiensi Kesimpulan */}
                    {data.brute_force.iterations > 0 && data.optimized.iterations < data.brute_force.iterations && (
                      <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg text-sm text-green-800 flex items-start gap-3">
                        <CheckCircle2 size={24} className="text-green-600 shrink-0" />
                        <div>
                          <strong className="block mb-1">Strategi Algoritma Terbukti Efisien!</strong>
                          Logika Algoritma yang diterapkan memotong jumlah node tree atau pencarian sebanyak <strong>{(((data.brute_force.iterations - data.optimized.iterations) / data.brute_force.iterations) * 100).toFixed(1)}%</strong> yang sangat mempermudah pencarian subset setimbang.
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Log Jejak Eksekusi (Tracing) */}
                <div className="bg-white border text-gray-900 border-gray-200 rounded-xl p-6 lg:col-span-2 card-shadow mt-2">
                  <h3 className="font-bold text-gray-800 mb-6 uppercase text-sm tracking-wider flex items-center gap-2">
                    <ListOrdered size={18} /> Perbandingan Pohon Keputusan Algoritma (Iterasi DFS)
                  </h3>

                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                    {/* Tree Brute Force */}
                    <div className="overflow-x-auto p-4 bg-gray-50 rounded-xl border border-gray-200 shadow-inner">
                      <h4 className="font-bold text-gray-700 mb-4 flex items-center gap-2 border-b pb-2"><Cpu size={16} /> Tree: Brute Force</h4>
                      {data.brute_force.tree ? (
                        <div className="min-w-max pr-8 pb-8">
                          {/* Akar Tree */}
                          <div className={`inline-block border p-3 rounded-lg shadow-sm bg-gray-200 border-gray-300 mb-1`}>
                            <div className={`font-bold text-sm text-gray-800`}>{data.brute_force.tree.name}</div>
                            <div className="text-xs text-gray-600 mt-1">{data.brute_force.tree.desc}</div>
                          </div>
                          {data.brute_force.tree.children && data.brute_force.tree.children.length > 0 && (
                            <div className="relative ml-4">
                              <div className="absolute left-0 top-0 bottom-0 w-0 border-l-2 border-gray-300 border-dashed"></div>
                              {data.brute_force.tree.children.map((child: TreeNode, i: number) => (
                                <TreeRenderer key={child.id} node={child} isLast={i === (data.brute_force.tree?.children.length ?? 0) - 1} />
                              ))}
                            </div>
                          )}
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500 italic">Data pohon pencarian tidak tersedia.</p>
                      )}
                    </div>

                    {/* Tree Logika Algoritma */}
                    <div className="overflow-x-auto p-4 bg-teal-50/30 rounded-xl border border-teal-200 shadow-inner">
                      <h4 className="font-bold text-teal-800 mb-4 flex items-center gap-2 border-b border-teal-100 pb-2"><Zap size={16} /> Tree: Logika Algoritma</h4>
                      {data.optimized.tree ? (
                        <div className="min-w-max pr-8 pb-8">
                          {/* Akar Tree */}
                          <div className={`inline-block border p-3 rounded-lg shadow-sm bg-teal-100 border-teal-300 mb-1`}>
                            <div className={`font-bold text-sm text-teal-900`}>{data.optimized.tree.name}</div>
                            <div className="text-xs text-teal-700 mt-1">{data.optimized.tree.desc}</div>
                          </div>
                          {data.optimized.tree.children && data.optimized.tree.children.length > 0 && (
                            <div className="relative ml-4">
                              <div className="absolute left-0 top-0 bottom-0 w-0 border-l-2 border-gray-300 border-dashed"></div>
                              {data.optimized.tree.children.map((child: TreeNode, i: number) => (
                                <TreeRenderer key={child.id} node={child} isLast={i === (data.optimized.tree?.children.length ?? 0) - 1} />
                              ))}
                            </div>
                          )}
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500 italic">Data pohon pencarian tidak tersedia.</p>
                      )}
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}

        </main>
      </div>
    </>
  );
}
