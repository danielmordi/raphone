import Dialpad from '@/components/dialer/dialpad';
import RecentCalls from '@/components/dialer/recent-calls';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { Head, usePage } from '@inertiajs/react';
import axios from 'axios';
import { Delete } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner'
import { index as virtualNumbersIndex } from '@/actions/App/Http/Controllers/VirtualNumberController';
import { index as voiceCallsIndex } from '@/actions/App/Http/Controllers/VoiceController';

import { useTwilioVoice } from '@/hooks/use-twilio-voice';
import { Phone, PhoneOff, Mic, MicOff } from 'lucide-react';

const formatPhoneNumber = (phoneNumber: string, countryCode?: string) => {
    let cleaned = phoneNumber.replace(/\D/g, '');
    let code = countryCode ? (countryCode.startsWith('+') ? countryCode : `+${countryCode}`) : '';

    // If no explicit code, try to extract it from the start of the phoneNumber if it starts with +
    if (!code && phoneNumber.startsWith('+')) {
        // Simple logic: + followed by 1-3 digits
        if (phoneNumber.startsWith('+1')) {
            code = '+1';
            cleaned = phoneNumber.slice(2).replace(/\D/g, '');
        } else if (phoneNumber.startsWith('+234')) {
            code = '+234';
            cleaned = phoneNumber.slice(4).replace(/\D/g, '');
        } else if (phoneNumber.startsWith('+44')) {
            code = '+44';
            cleaned = phoneNumber.slice(3).replace(/\D/g, '');
        } else {
            return phoneNumber;
        }
    }

    // Format for US (+1 XXX XXX XXXX)
    if (code === '+1' && cleaned.length === 10) {
        return `${code} ${cleaned.slice(0, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(6)}`;
    }

    // Format for Nigeria (+234 XXX XXX XXXX)
    if (code === '+234' && cleaned.length === 10) {
        return `${code} ${cleaned.slice(0, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(6)}`;
    }

    // Format for UK (+44 XXXX XXXXXX)
    if (code === '+44' && cleaned.length === 10) {
        return `${code} ${cleaned.slice(0, 4)} ${cleaned.slice(4)}`;
    }

    if (code) {
        return `${code} ${cleaned}`;
    }
    return phoneNumber;
};

export default function DialerPage({ virtualNumbers: initialVirtualNumbers = [] }: { virtualNumbers: any[] }) {
    const { auth } = usePage().props as any;
    const [phoneNumber, setPhoneNumber] = useState('');
    const [showRecents, setShowRecents] = useState(true);
    const [virtualNumbers, setVirtualNumbers] = useState<any[]>(initialVirtualNumbers);
    const [selectedFrom, setSelectedFrom] = useState<string>('');
    const [callLogs, setCallLogs] = useState<any[]>([]);
    const [isLoadingLogs, setIsLoadingLogs] = useState(false);

    const {
        isReady,
        callStatus,
        activeCall,
        incomingCall,
        isMuted,
        error: voiceError,
        makeCall,
        acceptCall,
        rejectCall,
        endCall,
        toggleMute
    } = useTwilioVoice();

    const isCallActive = callStatus !== 'disconnected' && !incomingCall;

    const filteredCallLogs = phoneNumber
        ? callLogs.filter(call =>
            call.contact_phone.toLowerCase().includes(phoneNumber.toLowerCase())
        )
        : callLogs;

    useEffect(() => {
        if (voiceError) {
            toast.error(voiceError);
        }
    }, [voiceError]);

    useEffect(() => {
        if (virtualNumbers.length > 0 && !selectedFrom) {
            setSelectedFrom(virtualNumbers[0].phone_number);
        }

        // Fetch call logs
        fetchCallLogs();
    }, [virtualNumbers]);

    const fetchCallLogs = async () => {
        setIsLoadingLogs(true);
        try {
            const response = await axios.get(voiceCallsIndex.url());
            setCallLogs(response.data.data || []);
        } catch (error) {
            console.error('Failed to fetch call logs', error);
        } finally {
            setIsLoadingLogs(false);
        }
    };

    const handleDigit = (digit: string) => {
        setPhoneNumber((prev) => formatPhoneNumber(prev + digit));
    };

    const handleBackspace = () => {
        setPhoneNumber((prev) => {
            const truncated = prev.slice(0, -1).trim();
            return formatPhoneNumber(truncated);
        });
    };

    const handleCall = async () => {
        if (!phoneNumber.trim()) return;
        if (!selectedFrom || !selectedFrom.trim()) {
            toast.error('Please select a virtual number to call from.');
            return;
        }

        if (!isReady) {
            toast.error('Voice system is not ready. Please wait or refresh.');
            return;
        }

        try {
            await makeCall(phoneNumber, selectedFrom);
            toast.success('Call initiated...');
            // fetchCallLogs(); // We'll fetch after call ends or relies on statusCallback
        } catch (error: any) {
            toast.error('Failed to initiate call.');
        }
    };

    return (
        <AppLayout>
            <Head title="Dialer" />

            <div className="flex min-h-screen flex-col bg-background pb-24 relative">
                {/* Header */}
                {!isCallActive && (
                    <div className="border-b border-sidebar-border/80">
                        <header className="flex items-center justify-between bg-card px-6 py-4">
                            <h1 className="text-2xl font-bold text-foreground">
                                Dialer
                            </h1>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => setShowRecents(!showRecents)}
                                    className="text-sm font-medium text-primary hover:underline"
                                >
                                    {showRecents ? 'Keypad' : 'Recents'}
                                </button>
                            </div>
                        </header>
                    </div>
                )}

                {/* Content */}
                <div className="flex flex-1 flex-col">
                    {/* From Selection & Phone Number Display */}
                    {!isCallActive && (
                        <div className="space-y-4 border-b border-border bg-card px-6 py-6">
                            <div className="flex items-center justify-between">
                                <div className="flex flex-col gap-1 flex-1">
                                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                        Call From
                                    </span>
                                    {virtualNumbers.length > 0 ? (
                                        <Select value={selectedFrom} onValueChange={setSelectedFrom}>
                                            <SelectTrigger className="w-[200px] h-8 text-xs bg-muted/50 border-none">
                                                <SelectValue placeholder="Select Number" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {virtualNumbers.map((num) => (
                                                    <SelectItem key={num.id} value={num.phone_number} className="text-xs">
                                                        {num.friendly_name || formatPhoneNumber(num.phone_number, num.country_code)}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    ) : (
                                        <span className="text-xs text-red-500">No virtual numbers owned</span>
                                    )}
                                </div>

                                <div className="flex flex-col items-end gap-1">
                                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                        Dial To
                                    </span>
                                    {phoneNumber && (
                                        <button
                                            onClick={() => setPhoneNumber('')}
                                            className="text-xs text-primary hover:underline"
                                        >
                                            Clear
                                        </button>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-center gap-2 mt-2 border">
                                <Input
                                    type="tel"
                                    value={phoneNumber}
                                    onChange={(e) => setPhoneNumber(formatPhoneNumber(e.target.value))}
                                    placeholder="Enter number (e.g. +1...)"
                                    className="flex-1 bg-transparent py-8 text-3xl font-semibold tracking-widest text-foreground border-none focus-visible:ring-0 placeholder:text-muted-foreground"
                                />
                                {phoneNumber && (
                                    <button
                                        onClick={handleBackspace}
                                        className="flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-muted"
                                    >
                                        <Delete
                                            className="h-5 w-5 text-muted-foreground"
                                            strokeWidth={1.5}
                                        />
                                    </button>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Dialpad or Recents */}
                    {!isCallActive && (
                        <>
                            {showRecents ? (
                                <div className="flex flex-1 flex-col overflow-hidden">
                                    {phoneNumber && filteredCallLogs.length === 0 && (
                                        <div className="p-6 border-b border-border">
                                            <button
                                                onClick={handleCall}
                                                className="flex w-full items-center justify-between gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4 transition-colors hover:bg-primary/10"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
                                                        <Phone className="h-5 w-5" />
                                                    </div>
                                                    <div className="text-left">
                                                        <p className="text-sm font-semibold text-foreground">Dial {phoneNumber}</p>
                                                        <p className="text-xs text-muted-foreground">Number not in your history</p>
                                                    </div>
                                                </div>
                                                <span className="text-xs font-medium text-primary">Call Now</span>
                                            </button>
                                        </div>
                                    )}
                                    <RecentCalls calls={filteredCallLogs} isLoading={isLoadingLogs} onRefresh={fetchCallLogs} />
                                </div>
                            ) : (
                                <Dialpad
                                    onDigit={handleDigit}
                                    onCall={handleCall}
                                    phoneNumber={phoneNumber}
                                />
                            )}
                        </>
                    )}

                    {/* Incoming Call Notification */}
                    {incomingCall && (
                        <div className="fixed inset-x-0 bottom-32 z-50 mx-auto max-w-sm px-4">
                            <div className="flex flex-col gap-4 rounded-3xl bg-card p-6 shadow-2xl border border-border">
                                <div className="text-center">
                                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest">Incoming Call</p>
                                    <p className="mt-1 text-2xl font-bold">{incomingCall.parameters.From}</p>
                                </div>
                                <div className="flex gap-4">
                                    <button
                                        onClick={rejectCall}
                                        className="flex-1 flex h-14 items-center justify-center rounded-2xl bg-destructive text-destructive-foreground hover:bg-destructive/90 transition-all"
                                    >
                                        <PhoneOff className="h-6 w-6" />
                                    </button>
                                    <button
                                        onClick={acceptCall}
                                        className="flex-1 flex h-14 items-center justify-center rounded-2xl bg-emerald-500 text-white hover:bg-emerald-600 transition-all animate-pulse"
                                    >
                                        <Phone className="h-6 w-6" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Active Call Controls */}
                    {isCallActive && (
                        <div className="flex flex-1 flex-col items-center justify-center bg-card px-6 py-12">
                            <div className="flex flex-col items-center gap-8 w-full max-w-sm">
                                <div className="text-center">
                                    <div className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary animate-pulse uppercase tracking-widest mb-4">
                                        {callStatus === 'ringing' ? 'Ringing...' : 'In Call'}
                                    </div>
                                    <p className="mt-1 text-4xl font-bold tracking-widest">{phoneNumber || formatPhoneNumber(activeCall?.parameters.To || '')}</p>
                                    <p className="mt-4 text-sm text-muted-foreground">
                                        via {(() => {
                                            const vn = virtualNumbers.find(v => v.phone_number === selectedFrom);
                                            return vn ? (vn.friendly_name || formatPhoneNumber(vn.phone_number, vn.country_code)) : formatPhoneNumber(selectedFrom);
                                        })()}
                                    </p>
                                </div>

                                <div className="grid grid-cols-3 items-center gap-8 w-full">
                                    <div className="flex flex-col items-center gap-2">
                                        <button
                                            onClick={toggleMute}
                                            className={`flex h-16 w-16 items-center justify-center rounded-full transition-all shadow-sm ${isMuted ? 'bg-amber-100 text-amber-600 ring-4 ring-amber-50' : 'bg-muted text-muted-foreground hover:bg-muted/80'
                                                }`}
                                        >
                                            {isMuted ? <MicOff className="h-7 w-7" /> : <Mic className="h-7 w-7" />}
                                        </button>
                                        <span className="text-xs font-medium text-muted-foreground">{isMuted ? 'Unmute' : 'Mute'}</span>
                                    </div>

                                    <div className="flex flex-col items-center gap-2">
                                        <button
                                            onClick={endCall}
                                            className="flex h-20 w-20 items-center justify-center rounded-full bg-destructive text-destructive-foreground shadow-2xl shadow-destructive/40 transition-all hover:scale-105 active:scale-95"
                                        >
                                            <PhoneOff className="h-10 w-10" />
                                        </button>
                                        <span className="text-xs font-medium text-destructive">End</span>
                                    </div>

                                    <div className="flex flex-col items-center gap-2 opacity-20 cursor-not-allowed">
                                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted text-muted-foreground">
                                            <Phone className="h-7 w-7" />
                                        </div>
                                        <span className="text-xs font-medium text-muted-foreground">Keypad</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Standard Call Button */}
                    {!showRecents && callStatus === 'disconnected' && !incomingCall && (
                        <div className="border-t border-border bg-card px-6 py-4">
                            <button
                                onClick={handleCall}
                                disabled={!phoneNumber.trim() || !selectedFrom || !isReady}
                                className="flex w-full items-center justify-center gap-2 rounded-full bg-primary py-4 font-semibold text-primary-foreground transition-all hover:shadow-lg active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <Phone className="h-5 w-5" />
                                Call
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
