



import { useState, useEffect } from 'react';
import { IDetectedBarcode, Scanner } from '@yudiel/react-qr-scanner';
import { FaCamera } from "react-icons/fa";
import { Button } from '@/components/ui/button';

interface ScanQRCodeProps {
    scannedData: string
    setScannedData: (string: string) => void
}

export default function ScanQRCode({ scannedData, setScannedData }: ScanQRCodeProps) {
    const [showScanner, setShowScanner] = useState<boolean>(false);
    const [hasCamera, setHasCamera] = useState<boolean>(false);

    async function setCameraPermission() {
        try {
            localStorage.setItem('cameraAllowedOnce', 'true');
        } catch {
            localStorage.removeItem('cameraAllowedOnce');
        }
    }

    useEffect(() => {

        async function checkCameraAvailability() {
            try {
                if (navigator.mediaDevices && navigator.mediaDevices.enumerateDevices) {
                    const devices = await navigator.mediaDevices.enumerateDevices();
                    const cameraExists = devices.some(device => device.kind === 'videoinput');
                    setHasCamera(cameraExists);
                }
            } catch (error) {
                console.error('Error checking camera availability:', error);
                setHasCamera(false);
            }
        }
        const cameraAllowedOnce = localStorage.getItem('cameraAllowedOnce');
        if (cameraAllowedOnce) {
            setHasCamera(true);
        } else {
            checkCameraAvailability();
        }

    }, []);

    const handleQRScan = (result: IDetectedBarcode[]) => {
        if (result && result.length > 0) {
            const scannedValue = result[0].rawValue;
            setScannedData(scannedValue);
        }
    };

    return (
        <div>
            {!scannedData && (
                hasCamera && showScanner ? (
                    <div className='m-2'>
                        <Scanner
                            onScan={handleQRScan}
                        />
                        <Button
                            onClick={() => {
                                setCameraPermission();
                                setShowScanner(false)
                            }
                            }
                            className='mt-2 w-full'
                        >
                            <FaCamera size={24} />
                            <span>Stäng kamera</span>
                        </Button>
                    </div>
                ) : (
                    <Button
                        onClick={() => setShowScanner(true)}
                        className='mt-4 lg:hidden'
                    >
                        <FaCamera size={24} />
                        <span>Skanna kod med kamera</span>
                    </Button>
                )
            )}
        </div>
    );
}