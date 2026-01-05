import { getToken } from '@/actions/App/Http/Controllers/VoiceController';
import { Device, Call } from '@twilio/voice-sdk';
import axios from 'axios';
import { useEffect, useState, useRef } from 'react';

export interface UseTwilioVoiceProps {
    onIncomingCall?: (call: Call) => void;
}

export function useTwilioVoice({ onIncomingCall }: UseTwilioVoiceProps = {}) {
    // State
    const [device, setDevice] = useState<Device | null>(null);
    const [isReady, setIsReady] = useState(false);
    const [activeCall, setActiveCall] = useState<Call | null>(null);
    const [callStatus, setCallStatus] = useState<string>('disconnected'); // disconnected, ringing, connected
    const [incomingCall, setIncomingCall] = useState<Call | null>(null);
    const [isMuted, setIsMuted] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [identity, setIdentity] = useState<string | null>(null);

    // Refs
    const deviceRef = useRef<Device | null>(null);

    // Initialize Twilio Device
    useEffect(() => {
        if (deviceRef.current) {
            return;
        }

        const initializeDevice = async () => {
            // Check if we are in a secure context
            if (!window.isSecureContext) {
                const msg = 'Twilio Voice requires a secure context (HTTPS) or localhost. Microphone access is disabled by your browser.';
                console.error(msg);
                setError(msg);
                return;
            }

            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                const msg = 'Microphone access (getUserMedia) is not supported by this browser or blocked due to security settings.';
                console.error(msg);
                setError(msg);
                return;
            }

            try {
                console.log('Fetching Twilio Access Token...');
                const response = await axios.get(getToken.url());
                const { token, identity: userIdentity } = response.data;
                console.log('Token received for identity:', userIdentity);
                setIdentity(userIdentity);

                // Create Device with minimal configuration
                const newDevice = new Device(token, {
                    logLevel: 1, // 0: None, 1: Error
                    // We'll let Twilio choose the best edge and codec to avoid acquisition issues
                });

                // Event Listeners
                newDevice.on('registered', () => {
                    console.log('Twilio Device Registered successfully for identity:', userIdentity);
                    setIsReady(true);
                    setError(null);
                });

                newDevice.on('unregistered', () => {
                    console.log('Twilio Device Unregistered');
                    setIsReady(false);
                });

                newDevice.on('error', (twilioError: any) => {
                    console.error('Twilio Device Error:', twilioError);

                    let message = twilioError.message || 'Twilio Device Error';

                    if (twilioError.code === 31402) {
                        message = 'Microphone Error (31402): The browser allowed permission but could not access the microphone. Please check if another app is using the mic or if your headset is plugged in correctly.';
                    } else if (twilioError.code === 53000) {
                        message = 'Connection Error (53000): Signaling connection failed. Possible causes: 1) System time mismatch, 2) Firewall/Network blocking WSS.';
                    }

                    setError(message);
                    setIsReady(false);
                });

                newDevice.on('incoming', (call: Call) => {
                    console.log('Incoming Call:', call);
                    setIncomingCall(call);

                    if (onIncomingCall) {
                        onIncomingCall(call);
                    }

                    call.on('disconnect', () => {
                        setIncomingCall(null);
                        setActiveCall(null);
                        setCallStatus('disconnected');
                    });
                });

                // Register Device
                deviceRef.current = newDevice;
                setDevice(newDevice);
                console.log('Registering Twilio Device...');
                await newDevice.register();

            } catch (err: any) {
                console.error('Failed to initialize Twilio device:', err);
                setError(err.message || 'Failed to initialize Twilio device');
            }
        };

        initializeDevice();

        return () => {
            // Cleanup on unmount
            if (deviceRef.current) {
                console.log('Cleaning up Twilio Device');
                const dev = deviceRef.current;
                deviceRef.current = null;
                dev.destroy();
            }
        };
    }, []);

    const makeCall = async (phoneNumber: string, fromVirtualNumber: string) => {
        if (!device || !isReady) {
            setError('Device not ready');
            return;
        }

        try {
            setCallStatus('ringing');
            const call = await device.connect({
                params: {
                    To: phoneNumber,
                    FromVirtualNumber: fromVirtualNumber
                }
            });

            setActiveCall(call);

            call.on('accept', () => {
                setCallStatus('connected');
                setError(null);
            });

            call.on('disconnect', () => {
                setCallStatus('disconnected');
                setActiveCall(null);
                setIsMuted(false);
            });

            call.on('error', (err: any) => {
                console.error('Call Error:', err);
                setError(err.message || 'Call Error');
                setCallStatus('disconnected');
                setActiveCall(null);
            });

        } catch (err: any) {
            console.error('Failed to make call:', err);
            setError(err.message || 'Failed to make call');
            setCallStatus('disconnected');
        }
    };

    const acceptCall = () => {
        if (incomingCall) {
            incomingCall.accept();
            setActiveCall(incomingCall);
            setIncomingCall(null);
            setCallStatus('connected');
        }
    };

    const rejectCall = () => {
        if (incomingCall) {
            incomingCall.reject();
            setIncomingCall(null);
        }
    };

    const endCall = () => {
        if (activeCall) {
            activeCall.disconnect();
        }
    };

    const toggleMute = () => {
        if (activeCall) {
            const newMuted = !isMuted;
            activeCall.mute(newMuted);
            setIsMuted(newMuted);
        }
    };

    return {
        isReady,
        activeCall,
        incomingCall,
        callStatus,
        isMuted,
        error,
        identity,
        makeCall,
        acceptCall,
        rejectCall,
        endCall,
        toggleMute
    };
}
