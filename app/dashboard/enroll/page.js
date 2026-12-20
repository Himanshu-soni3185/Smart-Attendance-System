'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Camera, X, Check, Loader2, UserPlus } from '@/components/Icons';
import { cn } from '@/lib/utils';
import CameraPreview from '@/components/CameraPreview';

export default function EnrollPage() {
  const router = useRouter();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ name: '', enrollno: '', dept: '' });
  
  // Camera State
  const [cameraActive, setCameraActive] = useState(false);
  const [capturedImage, setCapturedImage] = useState(null);
  const [captureMode, setCaptureMode] = useState('auto'); // 'auto' | 'manual'
  const [targetSamples, setTargetSamples] = useState(150);
  const [autoSampling, setAutoSampling] = useState(false);
  const [samples, setSamples] = useState([]);
  const [selectedBestIndex, setSelectedBestIndex] = useState(0);
  const [enrollProgress, setEnrollProgress] = useState({ current: 0, total: 0 });
  const [enrolling, setEnrolling] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [cameraSettings, setCameraSettings] = useState({ source: 'webcam', url: '' });
  
  const cameraRef = useRef(null);
  const autoStopRef = useRef(false);
  
  useEffect(() => {
    fetchStudents();
    const source = localStorage.getItem('faceguard_camera_source') || 'webcam';
    const url = localStorage.getItem('faceguard_wifi_url') || '';
    setCameraSettings({ source, url });
  }, []);
  const fetchStudents = async () => {
    try {
      const res = await fetch('/api/students');
      const data = await res.json();
      setStudents(data.students || []);
    } catch (err) {
      console.error("Failed to fetch students:", err);
    } finally {
      setLoading(false);
    }
  };





  const startAutoSampling = async () => {
    const count = Math.max(1, Math.min(300, Number(targetSamples) || 150));
    setErrorMsg('');
    setSuccessMsg('');
    setSamples([]);
    setSelectedBestIndex(0);
    setCapturedImage(null);
    setAutoSampling(true);
    autoStopRef.current = false;

    const collected = [];
    for (let i = 0; i < count; i++) {
      if (autoStopRef.current) break;
      const img = cameraRef.current?.capture();
      if (img) {
        collected.push(img);
        setSamples([...collected]);
      }
      await new Promise(resolve => setTimeout(resolve, 60));
    }

    setAutoSampling(false);
    if (collected.length > 0) {
      setCapturedImage(collected[0]);
      setSelectedBestIndex(0);
      cameraRef.current?.stop();
    } else {
      setErrorMsg("Could not capture samples. Make sure the camera is active.");
    }
  };

  const stopAutoSampling = () => {
    autoStopRef.current = true;
    setAutoSampling(false);
  };

  const removeSample = (idx) => {
    const updated = samples.filter((_, i) => i !== idx);
    setSamples(updated);
    if (updated.length === 0) {
      setCapturedImage(null);
      setSelectedBestIndex(0);
      return;
    }
    const nextBest = idx === selectedBestIndex ? 0 : idx < selectedBestIndex ? selectedBestIndex - 1 : selectedBestIndex;
    setSelectedBestIndex(nextBest);
    setCapturedImage(updated[nextBest]);
  };

  const handleEnroll = async () => {
    if (!formData.name || !formData.enrollno) {
      setErrorMsg("Name and Enroll No are required.");
      return;
    }
    const allSamples = samples.length > 0 ? samples : (capturedImage ? [capturedImage] : []);
    if (allSamples.length === 0) {
      setErrorMsg("Please capture a face image first.");
      return;
    }

    setEnrolling(true);
    setErrorMsg('');
    setSuccessMsg('');
    setEnrollProgress({ current: 0, total: allSamples.length });

    try {
      const bestIndex = Math.min(selectedBestIndex, allSamples.length - 1);
      const primaryImg = allSamples[bestIndex];

      // 1. Enroll student with the manually selected best sample
      const primaryRes = await fetch('/api/python-proxy/enroll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullname: formData.name,
          enrollno: formData.enrollno,
          dept: formData.dept,
          image: primaryImg,
          isTraining: true,
          isSample: false,
        }),
      });
      const primaryData = await primaryRes.json();
      if (!primaryData.ok) {
        setErrorMsg(primaryData.message || "Enrollment failed");
        return;
      }
      setEnrollProgress({ current: 1, total: allSamples.length });

      // 2. Upload remaining samples to improve model accuracy
      const remaining = allSamples.filter((_, i) => i !== bestIndex);
      for (let i = 0; i < remaining.length; i++) {
        await fetch('/api/python-proxy/enroll', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fullname: formData.name,
            enrollno: formData.enrollno,
            dept: formData.dept,
            image: remaining[i],
            isTraining: true,
            isSample: true,
          }),
        });
        setEnrollProgress({ current: i + 2, total: allSamples.length });
      }

      setSuccessMsg(`Enrolled with ${allSamples.length} sample${allSamples.length > 1 ? 's' : ''}!`);
      await fetchStudents();
      setFormData({ name: '', enrollno: '', dept: '' });
      setCapturedImage(null);
      setSamples([]);
      setSelectedBestIndex(0);
    } catch (err) {
      setErrorMsg(err.message || "Network error during enrollment");
    } finally {
      setEnrolling(false);
      setEnrollProgress({ current: 0, total: 0 });
    }
  };



  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#47b6e3] mb-2">Enroll Student</h2>
        <p className="text-slate-400 text-xs">Add a new user to the facial recognition system</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Panel 1: Enrollment Form & Camera */}
        <div className="bg-white/[0.03] backdrop-blur-md border border-[#1e293b] rounded-[2.5rem] p-8 w-full lg:w-[60%] flex flex-col shadow-xl">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-2xl bg-[#47b6e3]/10 flex items-center justify-center text-[#47b6e3]">
              <UserPlus size={20} />
            </div>
            <h4 className="text-xl font-bold text-white">
              Student Information
            </h4>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="md:col-span-2">
              <label className="block text-[10px] font-bold text-slate-500 mb-2 uppercase tracking-widest">Full Name</label>
              <input 
                type="text" 
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                placeholder="Enter full name"
                className="w-full bg-[#0b1220] border border-[#1e293b] rounded-2xl px-5 py-4 text-sm text-white outline-none focus:border-[#47b6e3] transition-all placeholder:text-slate-700"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-2 uppercase tracking-widest">Enrollment ID</label>
              <input 
                type="text" 
                value={formData.enrollno}
                onChange={e => setFormData({...formData, enrollno: e.target.value})}
                placeholder="e.g. 23ENG3CAI1045"
                className="w-full bg-[#0b1220] border border-[#1e293b] rounded-2xl px-5 py-4 text-sm text-white outline-none focus:border-[#47b6e3] transition-all placeholder:text-slate-700"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-2 uppercase tracking-widest">Department / Class</label>
              <input 
                type="text" 
                value={formData.dept}
                onChange={e => setFormData({...formData, dept: e.target.value})}
                placeholder="e.g. B.Tech CSE"
                className="w-full bg-[#0b1220] border border-[#1e293b] rounded-2xl px-5 py-4 text-sm text-white outline-none focus:border-[#47b6e3] transition-all placeholder:text-slate-700"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-1.5 h-1.5 rounded-full bg-[#47b6e3]" />
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Face Capture</span>
            </div>
            <div className="flex items-center gap-2 bg-[#0b1220] border border-[#1e293b] rounded-xl p-1">
              <button
                type="button"
                onClick={() => setCaptureMode('auto')}
                className={cn(
                  "px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all",
                  captureMode === 'auto' ? "bg-[#47b6e3] text-white" : "text-slate-400 hover:text-white"
                )}
              >
                Auto Sample
              </button>
              <button
                type="button"
                onClick={() => setCaptureMode('manual')}
                className={cn(
                  "px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all",
                  captureMode === 'manual' ? "bg-[#47b6e3] text-white" : "text-slate-400 hover:text-white"
                )}
              >
                Manual
              </button>
            </div>
          </div>

          {captureMode === 'auto' && !capturedImage && (
            <div className="mb-4 bg-[#0b1220] border border-[#1e293b] rounded-2xl p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-white">Auto-Sampling Count</p>
                <p className="text-[10px] text-slate-500">More samples improve recognition accuracy (default: 150)</p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={300}
                  value={targetSamples}
                  onChange={e => setTargetSamples(Math.max(1, Math.min(300, Number(e.target.value) || 1)))}
                  disabled={autoSampling}
                  className="w-20 bg-white/[0.04] border border-[#1e293b] rounded-xl px-3 py-2 text-sm text-white text-center outline-none focus:border-[#47b6e3]"
                />
                <span className="text-[10px] text-slate-500 uppercase font-bold">imgs</span>
              </div>
            </div>
          )}

          {/* Camera Preview Section */}
          <div className="flex flex-col items-center">
            <div className="w-full max-w-md relative">
              <CameraPreview 
                ref={cameraRef}
                aspectRatio="video"
                onStreamStarted={() => setCameraActive(true)}
                onStreamStopped={() => setCameraActive(false)}
                showDeviceSelector={false}
                useWifi={cameraSettings.source === 'wifi'}
                wifiUrl={cameraSettings.url}
              />

              {/* Overlay for captured image / sample selector */}
              {capturedImage && (
                <div className="bg-[#0b1220]/95 backdrop-blur-sm border border-[#1e293b] rounded-3xl flex flex-col items-center justify-center p-5 mt-4 animate-in fade-in zoom-in-95 duration-300">
                  <div className="relative w-32 h-32 md:w-36 md:h-36 rounded-[2rem] overflow-hidden border-4 border-[#47b6e3] shadow-2xl shadow-[#47b6e3]/20 mb-3">
                    <img src={samples[selectedBestIndex] || capturedImage} className="w-full h-full object-cover" alt="Best Selected" />
                    <span className="absolute bottom-1 left-1/2 -translate-x-1/2 bg-[#47b6e3] text-white text-[9px] font-bold uppercase px-2 py-0.5 rounded-full whitespace-nowrap">
                      Best Sample
                    </span>
                  </div>

                  {samples.length > 1 && (
                    <div className="w-full mb-4">
                      <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-2 text-center">
                        Select Best Sample ({samples.length} captured)
                      </p>
                      <div className="grid grid-cols-5 sm:grid-cols-6 gap-2 max-h-36 overflow-y-auto p-1 custom-scrollbar">
                        {samples.map((img, idx) => (
                          <div key={idx} className="relative group">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedBestIndex(idx);
                                setCapturedImage(img);
                              }}
                              className={cn(
                                "w-full aspect-square rounded-lg overflow-hidden border-2 transition-all",
                                idx === selectedBestIndex ? "border-[#47b6e3] ring-2 ring-[#47b6e3]/40" : "border-white/10 opacity-70 hover:opacity-100"
                              )}
                            >
                              <img src={img} alt={`Sample ${idx + 1}`} className="w-full h-full object-cover" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeSample(idx)}
                              title="Remove sample"
                              className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[9px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex gap-3 w-full max-w-[300px]">
                    <button 
                      onClick={handleEnroll} 
                      disabled={enrolling}
                      className="flex-1 bg-emerald-500 text-white py-3 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 hover:opacity-90 transition-all disabled:opacity-60"
                    >
                      {enrolling ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          {enrollProgress.total > 0 ? `${enrollProgress.current}/${enrollProgress.total}` : 'Enrolling...'}
                        </>
                      ) : (
                        <>
                          <Check size={18} /> Enroll ({samples.length || 1})
                        </>
                      )}
                    </button>
                    <button 
                      onClick={() => {
                        setCapturedImage(null);
                        setSamples([]);
                        setSelectedBestIndex(0);
                        cameraRef.current?.start();
                      }} 
                      disabled={enrolling}
                      className="flex-1 bg-slate-800 text-slate-400 py-3 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-slate-700 transition-all"
                    >
                      Retake
                    </button>
                  </div>
                </div>
              )}

              {/* Action buttons below (only when NOT showing captured image) */}
              {!capturedImage && (
                <div className="mt-6">
                  {!cameraActive ? (
                    <button 
                      onClick={() => cameraRef.current?.start()}
                      className="w-full bg-[#47b6e3] text-white py-4 rounded-2xl text-sm font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#47b6e3]/20"
                    >
                      <Camera size={18} /> Open Camera
                    </button>
                  ) : autoSampling ? (
                    <div className="flex gap-3">
                      <div className="flex-[2] bg-[#0b1220] border border-[#47b6e3]/40 text-[#47b6e3] py-4 rounded-2xl text-sm font-bold flex items-center justify-center gap-2">
                        <Loader2 size={18} className="animate-spin" /> Capturing {samples.length} / {targetSamples}...
                      </div>
                      <button
                        onClick={stopAutoSampling}
                        className="flex-1 bg-red-500/10 text-red-400 border border-red-500/20 py-4 rounded-2xl text-sm font-bold hover:bg-red-500/20 transition-all"
                      >
                        Stop
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-3 animate-in slide-in-from-bottom-2 duration-300">
                      {captureMode === 'auto' ? (
                        <button
                          onClick={startAutoSampling}
                          className="flex-[2] bg-gradient-to-r from-[#47b6e3] to-[#ff4bbd] text-white py-4 rounded-2xl text-sm font-bold flex items-center justify-center gap-3 shadow-lg shadow-blue-500/20"
                        >
                          <Camera size={18} /> Auto Capture ({targetSamples})
                        </button>
                      ) : (
                        <button 
                          onClick={() => {
                            const img = cameraRef.current?.capture();
                            if (img) {
                              setSamples([img]);
                              setSelectedBestIndex(0);
                              setCapturedImage(img);
                              cameraRef.current?.stop();
                            }
                          }}
                          className="flex-[2] bg-gradient-to-r from-[#47b6e3] to-[#ff4bbd] text-white py-4 rounded-2xl text-sm font-bold flex items-center justify-center gap-3 shadow-lg shadow-blue-500/20"
                        >
                          <Camera size={18} /> Click (Capture Photo)
                        </button>
                      )}
                      <button 
                        onClick={() => cameraRef.current?.stop()}
                        className="flex-1 bg-red-500/10 text-red-400 border border-red-500/20 py-4 rounded-2xl text-sm font-bold hover:bg-red-500/20 transition-all"
                      >
                        Close Cam
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {errorMsg && (
            <div className="mt-3 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs">
              {errorMsg}
            </div>
          )}
          
          {successMsg && (
            <div className="mt-3 p-3 bg-[rgba(56,189,248,0.05)] border border-[#47b6e3]/30 rounded-xl flex items-center gap-3 transition-all duration-300">
              <div className="bg-[#47b6e3]/10 p-2 rounded-full">
                <Check size={16} className="text-[#47b6e3]" />
              </div>
              <div>
                <p className="text-[#47b6e3] text-sm font-semibold">Enrolled Successfully</p>
                <p className="text-slate-400 text-[11px] mt-0.5">{successMsg}</p>
              </div>
            </div>
          )}
        </div>

        {/* Panel 2: Enrolled Students List */}
        <div className="bg-white/[0.03] backdrop-blur-md border border-[#1e293b] rounded-2xl p-5 w-full lg:w-[40%] flex flex-col h-[600px]">
          <div className="mb-6">
            <h4 className="text-base font-semibold text-white">Enrolled Students ({students.length})</h4>
          </div>

          {loading ? (
            <div className="flex-1 flex items-center justify-center">
              <Loader2 className="animate-spin text-slate-500" size={24} />
            </div>
          ) : students.length === 0 ? (
            <div className="flex-1">
              <p className="text-slate-300 text-sm mb-1">No users enrolled yet</p>
              <p className="text-slate-500 text-[11px]">Capture a face to enroll the first user</p>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
              {students.map(student => (
                <div key={student._id} className="bg-[#0b1220] border border-[#1e293b] rounded-xl p-3 flex gap-3 items-center group hover:border-[#47b6e3]/30 transition-colors">
                  <div className="w-10 h-10 rounded-full overflow-hidden border border-[#1e293b] bg-slate-800 flex-shrink-0">
                    {student.profilePic ? (
                      <img 
                        src={`${student.profilePic}${student.profilePic.includes('?') ? '&' : '?'}t=${student.updatedAt ? new Date(student.updatedAt).getTime() : Date.now()}`} 
                        alt={student.fullname} 
                        className="w-full h-full object-cover" 
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-500 text-xs uppercase font-bold">
                        {student.fullname.charAt(0)}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h5 className="text-white font-bold text-sm mb-0.5 truncate">{student.fullname}</h5>
                    <p className="text-slate-500 text-[10px]">ID: {student.enrollno}</p>
                    <button 
                      onClick={() => router.push('/dashboard/students')}
                      className="mt-1 text-[9px] text-[#47b6e3] hover:underline font-bold uppercase tracking-tighter"
                    >
                      + Add Samples
                    </button>
                  </div>
                  <div className="text-right flex flex-col items-end">
                    <span className="text-[10px] text-slate-500 mb-0.5">Samples</span>
                    <span className="bg-[#47b6e3]/10 text-[#47b6e3] w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-bold">
                      {student.sampleCount || 0}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
